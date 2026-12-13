import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { createStudentSession, getStudentSession, isMobileBearerRequested } from "@/lib/auth";

export async function POST(req: Request) {
  try {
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

    if (new Date() > changeRequest.expiresAt) {
      await prisma.emailChangeRequest.delete({ where: { studentId: student.id } });
      return NextResponse.json(
        { success: false, message: "Verification code has expired. Please request a new code." },
        { status: 400 }
      );
    }

    // 4. Verify OTP
    const isMatch = await bcrypt.compare(otp.trim(), changeRequest.otpHash);
    if (!isMatch) {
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

    const updatedStudent = await prisma.student.update({
      where: { id: student.id },
      data: { email: cleanNewEmail },
    });

    // 6. Delete OTP request record
    await prisma.emailChangeRequest.delete({
      where: { studentId: student.id },
    });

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
  } catch (error: any) {
    console.error("verify-otp error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to verify OTP." },
      { status: 500 }
    );
  }
}