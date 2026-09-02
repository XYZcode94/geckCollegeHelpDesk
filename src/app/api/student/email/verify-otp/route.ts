import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { newEmail, currentEmail, otp } = await req.json();

    if (!newEmail || !otp) {
      return NextResponse.json(
        { success: false, message: "Missing required fields." },
        { status: 400 }
      );
    }

    const cleanNewEmail = newEmail.toLowerCase().trim();
    const cleanCurrentEmail = currentEmail ? currentEmail.toLowerCase().trim() : null;

    // 1. Identify student via cookies
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    let student = null;

    for (const c of allCookies) {
      try {
        const parsed = JSON.parse(decodeURIComponent(c.value));
        if (parsed.id || parsed.studentId || parsed.rollNo || parsed.email) {
          student = await prisma.student.findFirst({
            where: {
              OR: [
                { id: parsed.id || parsed.studentId || undefined },
                { rollNo: parsed.rollNo || undefined },
                { email: parsed.email || undefined },
              ],
            },
          });
          if (student) break;
        }
      } catch {
        // Not a JSON cookie
      }
    }

    // 2. Fallback using current email
    if (!student && cleanCurrentEmail) {
      student = await prisma.student.findUnique({
        where: { email: cleanCurrentEmail },
      });
    }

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

    // 5. Update student email in Neon PostgreSQL
    const updatedStudent = await prisma.student.update({
      where: { id: student.id },
      data: { email: cleanNewEmail },
    });

    // 6. Delete OTP request record
    await prisma.emailChangeRequest.delete({
      where: { studentId: student.id },
    });

    // 7. Sync cookies if student_session exists
    const sessionCookie = cookieStore.get("student_session");
    if (sessionCookie) {
      try {
        const parsed = JSON.parse(decodeURIComponent(sessionCookie.value));
        parsed.email = cleanNewEmail;
        cookieStore.set("student_session", JSON.stringify(parsed), {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
        });
      } catch {
        // Ignored
      }
    }

    return NextResponse.json({
      success: true,
      message: "Email updated successfully in database.",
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