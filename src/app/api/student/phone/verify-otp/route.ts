import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getStudentSession } from "@/lib/auth";
import { isValidOTPFormat, MAX_OTP_ATTEMPTS, normalizeOTP } from "@/lib/otpUtils";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { normalizePhoneNumber } from "@/lib/whatsappOtp";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ipLimit = await enforceRateLimit("otpVerifyIp", getClientIp(req));
    if (!ipLimit.success) {
      return rateLimitResponse(
        ipLimit,
        "Too many verification attempts. Please try again later."
      );
    }

    const session = await getStudentSession(req);
    if (!session || !session.studentId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in again." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => null);
    const normalized = normalizePhoneNumber(body?.newPhone ?? body?.phone);
    const otp = normalizeOTP(String(body?.otp ?? ""));

    if (!normalized.valid || !isValidOTPFormat(otp, 6)) {
      return NextResponse.json(
        {
          success: false,
          message: !normalized.valid
            ? normalized.message
            : "Please enter the 6-character WhatsApp verification code.",
        },
        { status: 400 }
      );
    }

    const phoneLimit = await enforceRateLimit(
      "otpVerifyPhone",
      `student:${session.studentId}`
    );
    if (!phoneLimit.success) {
      return rateLimitResponse(
        phoneLimit,
        "Too many verification attempts. Please try again later."
      );
    }

    const changeRequest = await prisma.phoneChangeRequest.findUnique({
      where: { studentId: session.studentId },
    });

    if (!changeRequest) {
      return NextResponse.json(
        {
          success: false,
          message: "No active phone verification request found. Request a new OTP.",
        },
        { status: 400 }
      );
    }

    const storedNorm = normalizePhoneNumber(changeRequest.newPhone);
    if (!storedNorm.valid || storedNorm.digits !== normalized.digits) {
      return NextResponse.json(
        {
          success: false,
          message: "Phone number does not match the active verification request.",
        },
        { status: 400 }
      );
    }

    const now = new Date();
    if (now > changeRequest.expiresAt) {
      await prisma.phoneChangeRequest.deleteMany({
        where: { id: changeRequest.id, otpHash: changeRequest.otpHash },
      });
      return NextResponse.json(
        { success: false, message: "Verification code has expired. Request a new code." },
        { status: 400 }
      );
    }

    if (changeRequest.attempts >= MAX_OTP_ATTEMPTS) {
      await prisma.phoneChangeRequest.deleteMany({
        where: { id: changeRequest.id, otpHash: changeRequest.otpHash },
      });
      return NextResponse.json(
        { success: false, message: "Too many failed attempts. Request a new code." },
        { status: 400 }
      );
    }

    // Atomic attempt reservation
    const reserved = await prisma.phoneChangeRequest.updateMany({
      where: {
        id: changeRequest.id,
        otpHash: changeRequest.otpHash,
        expiresAt: { gt: now },
        attempts: { lt: MAX_OTP_ATTEMPTS },
      },
      data: { attempts: { increment: 1 } },
    });

    if (reserved.count === 0) {
      return NextResponse.json(
        { success: false, message: "Too many failed attempts or code expired. Request a new code." },
        { status: 400 }
      );
    }

    const isMatch = await bcrypt.compare(otp, changeRequest.otpHash);
    if (!isMatch) {
      if (changeRequest.attempts + 1 >= MAX_OTP_ATTEMPTS) {
        await prisma.phoneChangeRequest.deleteMany({
          where: {
            id: changeRequest.id,
            otpHash: changeRequest.otpHash,
            attempts: { gte: MAX_OTP_ATTEMPTS },
          },
        });
        return NextResponse.json(
          { success: false, message: "Too many failed attempts. Request a new code." },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { success: false, message: "Invalid verification code. Please check and try again." },
        { status: 400 }
      );
    }

    // Atomically consume OTP and mark phone verified ONLY after success
    const updatedStudent = await prisma.$transaction(async (tx) => {
      const consumed = await tx.phoneChangeRequest.deleteMany({
        where: {
          id: changeRequest.id,
          otpHash: changeRequest.otpHash,
          expiresAt: { gt: new Date() },
        },
      });
      if (consumed.count === 0) return null;

      return tx.student.update({
        where: { id: session.studentId },
        data: {
          phone: normalized.display,
          phoneVerified: true,
          phoneVerifiedAt: new Date(),
        },
        select: {
          id: true,
          fullName: true,
          phone: true,
          phoneVerified: true,
          phoneVerifiedAt: true,
        },
      });
    });

    if (!updatedStudent) {
      return NextResponse.json(
        { success: false, message: "Verification code already used or expired. Request a new code." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Phone number verified and updated successfully.",
      student: updatedStudent,
    });
  } catch (error) {
    console.error("phone verify-otp error:", error instanceof Error ? error.message : "Unknown");
    return NextResponse.json(
      { success: false, message: "Failed to verify phone OTP." },
      { status: 500 }
    );
  }
}
