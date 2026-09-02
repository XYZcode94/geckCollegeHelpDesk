import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import crypto from "crypto";
import nodemailer from "nodemailer";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, message: "Email is required." },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();

    const student = await prisma.student.findUnique({
      where: { email: cleanEmail },
    });

    // Security practice: Don't reveal if the email exists or not to prevent user enumeration
    if (!student) {
      return NextResponse.json(
        { success: true, message: "If an account exists, a reset link has been sent." },
        { status: 200 }
      );
    }

    // 1. Generate a secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenExpiry = new Date(Date.now() + 1000 * 60 * 15); // Valid for 15 minutes

    // 2. Save token to student record
    await prisma.student.update({
      where: { id: student.id },
      data: {
        resetToken,
        resetTokenExpiry,
      },
    });

    // 3. Create the reset link
    const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${resetToken}&email=${encodeURIComponent(cleanEmail)}`;

    // 4. Configure Gmail SMTP Transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_SERVER_USER?.trim(),
        pass: process.env.EMAIL_SERVER_PASSWORD?.replace(/\s+/g, "").trim(),
      },
    });

    // 5. Send the reset password email
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_SERVER_USER,
      to: cleanEmail,
      subject: "Password Reset Request — Student Portal",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
          <h2 style="color: #4f46e5; margin-bottom: 8px;">Reset Your Password</h2>
          <p style="color: #475569; font-size: 14px; line-height: 1.6;">
            Hello <strong>${student.fullName}</strong>,<br />
            We received a request to reset your password for your student portal account.
          </p>

          <div style="text-align: center; margin: 24px 0;">
            <a href="${resetLink}" style="background-color: #4f46e5; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 10px; font-weight: bold; font-size: 14px; display: inline-block;">
              Reset Password
            </a>
          </div>

          <p style="color: #64748b; font-size: 12px; line-height: 1.5;">
            Or copy and paste this link into your browser:<br />
            <a href="${resetLink}" style="color: #4f46e5; word-break: break-all;">${resetLink}</a>
          </p>

          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />

          <p style="color: #94a3b8; font-size: 11px; margin: 0;">
            This link is valid for 15 minutes. If you did not request this, you can safely ignore this email.
          </p>
        </div>
      `,
    });

    console.log(`[Password Reset] Dispatched reset email to: ${cleanEmail}`);

    return NextResponse.json(
      { success: true, message: "If an account exists, a reset link has been sent." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot Password API Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}