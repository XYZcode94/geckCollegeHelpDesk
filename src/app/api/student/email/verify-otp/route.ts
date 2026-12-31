import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { createStudentSession, getStudentSession, isMobileBearerRequested } from "@/lib/auth";
import { MAX_OTP_ATTEMPTS, normalizeOTP } from "@/lib/otpUtils";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";

export async function POST(req: Request) {
  try {
    const ipLimit = await enforceRateLimit("otpVerifyIp", getClientIp(req));
    if (!ipLimit.success) {
      return rateLimitResponse(
        ipLimit,
        "Too many verification attempts. Please try again later."
      );
    }

    const { newEmail, otp } = await req.json();

    if (typeof newEmail !== "string" || typeof otp !== "string" || !newEmail || !otp) {
      return NextResponse.json(
        { success: false, message: "Missing required fields." },
        { status: 400 }
      );
    }

    const cleanNewEmail = newEmail.toLowerCase().trim();
    const session = await getStudentSession(req);
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in again." },
        { status: 401 }
      );
    }

    const emailLimit = await enforceRateLimit("otpVerifyEmail", `student:${session.studentId}`);
    if (!emailLimit.success) {
      return rateLimitResponse(
        emailLimit,
        "Too many verification attempts. Please try again later."
      );
    }

    const student = await prisma.student.findUnique({
      where: { id: session.studentId },
    });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Session not found." },
        { status: 401 }
      );
    }

    // 3. Find pending change request
    const changeRequest = await prisma.emailChangeRequest.findUnique({
      where: { studentId: student.id },
    });

    if (!changeRequest) {
      return NextResponse.json(
        { success: false, message: "No active verification request found. Please request a new OTP." },
        { status: 400 }
      );
    }

    if (changeRequest.newEmail.toLowerCase() !== cleanNewEmail) {
      return NextResponse.json(
        { success: false, message: "Email does not match the active request." },
        { status: 400 }
      );
    }

    const now = new Date();
    if (now > changeRequest.expiresAt) {
      await prisma.emailChangeRequest.deleteMany({
        where: { id: changeRequest.id, otpHash: changeRequest.otpHash },
      });
      return NextResponse.json(
        { success: false, message: "Verification code has expired. Please request a new code." },
        { status: 400 }
      );
    }

    if (changeRequest.attempts >= MAX_OTP_ATTEMPTS) {
      await prisma.emailChangeRequest.deleteMany({
        where: { id: changeRequest.id, otpHash: changeRequest.otpHash },
      });
      return NextResponse.json(
        { success: false, message: "Too many failed attempts. Please request a new code." },
        { status: 400 }
      );
    }

    const reserved = await prisma.emailChangeRequest.updateMany({
      where: {
        id: changeRequest.id,
        otpHash: changeRequest.otpHash,
        expiresAt: { gt: now },
        attempts: { lt: MAX_OTP_ATTEMPTS },
      },
      data: {
        attempts: { increment: 1 },
      },
    });

    if (reserved.count === 0) {
      return NextResponse.json(
        { success: false, message: "Too many failed attempts or code expired. Please request a new code." },
        { status: 400 }
      );
    }

    // 4. Verify OTP (case-insensitive alphanumeric normalized)
    const isMatch = await bcrypt.compare(normalizeOTP(otp), changeRequest.otpHash);
    if (!isMatch) {
      const exhausted = changeRequest.attempts + 1 >= MAX_OTP_ATTEMPTS;
      if (exhausted) {
        await prisma.emailChangeRequest.deleteMany({
          where: {
            id: changeRequest.id,
            otpHash: changeRequest.otpHash,
            attempts: { gte: MAX_OTP_ATTEMPTS },
          },
        });
        return NextResponse.json(
          { success: false, message: "Too many failed attempts. Please request a new code." },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { success: false, message: "Invalid verification code. Please check and try again." },
        { status: 400 }
      );
    }

    const existingEmail = await prisma.student.findUnique({
      where: { email: cleanNewEmail },
      select: { id: true },
    });
    if (existingEmail && existingEmail.id !== student.id) {
      return NextResponse.json(
        { success: false, message: "This email is already registered to another account." },
        { status: 409 }
      );
    }

    // 5. Atomically consume OTP and update email so a code cannot be replayed
    const updatedStudent = await prisma.$transaction(async (tx) => {
      const consumed = await tx.emailChangeRequest.deleteMany({
        where: {
          id: changeRequest.id,
          otpHash: changeRequest.otpHash,
          expiresAt: { gt: new Date() },
        },
      });
      if (consumed.count === 0) {
        return null;
      }
      return tx.student.update({
        where: { id: student.id },
        data: {
          email: cleanNewEmail,
          emailVerified: true,
          emailVerifiedAt: new Date(),
        },
      });
    });

    if (!updatedStudent) {
      return NextResponse.json(
        { success: false, message: "Verification code has already been used or expired. Please request a new code." },
        { status: 400 }
      );
    }

    const updatedToken = await createStudentSession(updatedStudent.id, updatedStudent.email);

    return NextResponse.json({
      success: true,
      message: "Email updated successfully in database.",
      ...(isMobileBearerRequested(req)
        ? { accessToken: updatedToken, tokenType: "Bearer" }
        : {}),
      student: {
        id: updatedStudent.id,
        email: updatedStudent.email,
        fullName: updatedStudent.fullName,
      },
    });
  } catch (error) {
    console.error("verify-otp error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to verify OTP." },
      { status: 500 }
    );
  }
}