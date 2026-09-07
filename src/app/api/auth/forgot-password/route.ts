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

    // 3. Dynamic Base URL Resolution
    // Prioritizes NEXT_PUBLIC_APP_URL, falls back to incoming request host headers, then production domain
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto") || "https";
    const headerOrigin = host ? `${protocol}://${host}` : null;

    const baseUrl = (
      process.env.NEXT_PUBLIC_APP_URL ||
      headerOrigin ||
      "https://www.geckishanganj.org"
    ).replace(/\/+$/, "");

    // Points to the actual student reset password route
    const resetLink = `${baseUrl}/student/reset-password?token=${resetToken}&email=${encodeURIComponent(cleanEmail)}`;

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