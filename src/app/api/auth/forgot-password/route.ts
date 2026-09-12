import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import crypto from "crypto";
import nodemailer from "nodemailer";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { success: false, message: "Email is required." },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();

    const student = await prisma.student.findUnique({
      where: { email: cleanEmail },
      select: { id: true, fullName: true, email: true, status: true },
    });

    const genericSuccess = {
      success: true,
      message: "If an account exists with this email address, a password reset link has been sent.",
    };

    // Prevent user enumeration
    if (!student || student.status !== "ACTIVE") {
      return NextResponse.json(genericSuccess, { status: 200 });
    }

    // 1. Generate secure raw random token
    const rawToken = crypto.randomBytes(32).toString("hex");

    // 2. Hash token using SHA-256 for secure database storage
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const resetTokenExpiry = new Date(Date.now() + 1000 * 60 * 15); // 15 minutes

    // 3. Save hashed token in database
    await prisma.student.update({
      where: { id: student.id },
      data: {
        resetToken: hashedToken,
        resetTokenExpiry,
      },
    });

    // 4. Safe Base URL Resolution (Strictly prefer configured environment variable)
    const baseUrl = (
      process.env.NEXT_PUBLIC_APP_URL || "https://www.geckishanganj.org"
    ).replace(/\/+$/, "");

    // Construct URL with the unhashed raw token for the email link
    const resetLink = `${baseUrl}/student/reset-password?token=${rawToken}&email=${encodeURIComponent(cleanEmail)}`;

    // 5. Configure SMTP Transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_SERVER_USER?.trim(),
        pass: process.env.EMAIL_SERVER_PASSWORD?.replace(/\s+/g, "").trim(),
      },
    });

    // 6. Send the reset password email
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_SERVER_USER,
      to: cleanEmail,
      subject: "Password Reset Request — Student Portal | GEC Kishanganj",
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 520px; margin: auto; padding: 32px 24px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff;">
          <div style="margin-bottom: 20px;">
            <span style="font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #d97706;">GEC KISHANGANJ</span>
            <h2 style="color: #0f172a; font-size: 22px; font-weight: 800; margin: 4px 0 0 0;">Reset Your Password</h2>
          </div>

          <p style="color: #475569; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
            Hello <strong>${student.fullName}</strong>,<br />
            We received a request to reset the password for your student portal account. Click the button below to choose a new password.
          </p>

          <div style="text-align: center; margin: 28px 0;">
            <a href="${resetLink}" style="background-color: #d97706; color: #ffffff; text-decoration: none; padding: 13px 28px; border-radius: 12px; font-weight: 700; font-size: 13px; letter-spacing: 0.05em; display: inline-block;">
              Reset Password
            </a>
          </div>

          <p style="color: #64748b; font-size: 12px; line-height: 1.6; margin: 0 0 10px 0;">
            Or copy and paste this link into your browser:<br />
            <a href="${resetLink}" style="color: #d97706; word-break: break-all; text-decoration: underline;">${resetLink}</a>
          </p>

          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0 16px 0;" />

          <p style="color: #94a3b8; font-size: 11px; line-height: 1.5; margin: 0;">
            This single-use link expires in 15 minutes. If you did not initiate this request, you can safely disregard this email.
          </p>
        </div>
      `,
    });

    return NextResponse.json(genericSuccess, { status: 200 });
  } catch (error) {
    console.error("Forgot Password API Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}