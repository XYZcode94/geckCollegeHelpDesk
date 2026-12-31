import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getStudentSession } from "@/lib/auth";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { randomInt } from "node:crypto";

export async function POST(req: Request) {
  try {
    const ipLimit = await enforceRateLimit("otpSendIp", getClientIp(req));
    if (!ipLimit.success) {
      return rateLimitResponse(
        ipLimit,
        "Too many verification code requests. Please try again later."
      );
    }

    const body = await req.json().catch(() => null);
    const { newEmail, currentPassword } = (body ?? {}) as {
      newEmail?: unknown;
      currentPassword?: unknown;
    };

    if (typeof newEmail !== "string" || !newEmail.includes("@")) {
      return NextResponse.json(
        { success: false, message: "Valid email address required." },
        { status: 400 }
      );
    }

    if (typeof currentPassword !== "string" || !currentPassword) {
      return NextResponse.json(
        {
          success: false,
          code: "STEP_UP_REQUIRED",
          message: "Please confirm your current password before changing your email address.",
        },
        { status: 400 }
      );
    }

    const cleanNewEmail = newEmail.toLowerCase().trim();
    const session = await getStudentSession(req);
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please log in to change your email address." },
        { status: 401 }
      );
    }

    const studentLimit = await enforceRateLimit("otpSendEmail", `student:${session.studentId}`);
    if (!studentLimit.success) {
      return rateLimitResponse(
        studentLimit,
        "Too many verification code requests. Please wait before requesting another."
      );
    }

    const emailLimit = await enforceRateLimit("otpSendEmail", `email:${cleanNewEmail}`);
    if (!emailLimit.success) {
      return rateLimitResponse(
        emailLimit,
        "Too many verification codes requested for this email. Please wait before requesting another."
      );
    }

    const student = await prisma.student.findUnique({
      where: { id: session.studentId },
    });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student account not found. Please log in again." },
        { status: 401 }
      );
    }

    const passwordOk = await bcrypt.compare(currentPassword, student.passwordHash);
    if (!passwordOk) {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_PASSWORD",
          message: "Current password is incorrect. Email change was not initiated.",
        },
        { status: 403 }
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
    const rawOtp = randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(rawOtp, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // 5. Upsert to EmailChangeRequest table
    await prisma.emailChangeRequest.upsert({
      where: { studentId: student.id },
      update: {
        newEmail: cleanNewEmail,
        otpHash,
        attempts: 0,
        expiresAt,
      },
      create: {
        studentId: student.id,
        newEmail: cleanNewEmail,
        otpHash,
        attempts: 0,
        expiresAt,
      },
    });

    // 6. Send OTP Email
    const escapedStudentName = student.fullName.replace(/[&<>"']/g, (character) => {
      const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;",
      };
      return entities[character] || character;
    });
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
          <p style="color: #475569; font-size: 14px;">Hello ${escapedStudentName}, use the verification code below to confirm your new email address:</p>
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
  } catch (error) {
    console.error("request-otp error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to process request." },
      { status: 500 }
    );
  }
}