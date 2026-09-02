import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { newEmail, currentEmail } = await req.json();

    if (!newEmail || !newEmail.includes("@")) {
      return NextResponse.json(
        { success: false, message: "Valid email address required." },
        { status: 400 }
      );
    }

    const cleanNewEmail = newEmail.toLowerCase().trim();
    const cleanCurrentEmail = currentEmail ? currentEmail.toLowerCase().trim() : null;

    // 1. Identify student from cookies first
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

    // 2. Fallback: Lookup by currentEmail passed from authenticated profile state
    if (!student && cleanCurrentEmail) {
      student = await prisma.student.findUnique({
        where: { email: cleanCurrentEmail },
      });
    }

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student account not found. Please log in again." },
        { status: 401 }
      );
    }

    if (student.email.toLowerCase() === cleanNewEmail) {
      return NextResponse.json(
        { success: false, message: "New email cannot be identical to your current email." },
        { status: 400 }
      );
    }

    // 3. Prevent duplicate emails across accounts
    const existingEmail = await prisma.student.findUnique({
      where: { email: cleanNewEmail },
    });

    if (existingEmail && existingEmail.id !== student.id) {
      return NextResponse.json(
        { success: false, message: "This email is already registered to another account." },
        { status: 400 }
      );
    }

    // 4. Generate 6-digit OTP & Hash
    const rawOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(rawOtp, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // 5. Upsert to EmailChangeRequest table
    await prisma.emailChangeRequest.upsert({
      where: { studentId: student.id },
      update: {
        newEmail: cleanNewEmail,
        otpHash,
        expiresAt,
      },
      create: {
        studentId: student.id,
        newEmail: cleanNewEmail,
        otpHash,
        expiresAt,
      },
    });

    // 6. Send OTP Email
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_SERVER_USER?.trim(),
        pass: process.env.EMAIL_SERVER_PASSWORD?.replace(/\s+/g, "").trim(),
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_SERVER_USER,
      to: cleanNewEmail,
      subject: "Verification Code — Student Portal Email Update",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
          <h2 style="color: #4f46e5; margin-bottom: 8px;">Verify Your New Email</h2>
          <p style="color: #475569; font-size: 14px;">Hello ${student.fullName}, use the verification code below to confirm your new email address:</p>
          <div style="background: #f1f5f9; padding: 18px; text-align: center; border-radius: 12px; margin: 20px 0;">
            <span style="font-size: 30px; font-weight: 800; letter-spacing: 8px; color: #0f172a; font-family: monospace;">${rawOtp}</span>
          </div>
          <p style="color: #64748b; font-size: 12px;">This code will expire in 10 minutes. If you did not request this, please disregard.</p>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      message: `Verification code sent to ${cleanNewEmail}`,
    });
  } catch (error: any) {
    console.error("request-otp error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to process request." },
      { status: 500 }
    );
  }
}