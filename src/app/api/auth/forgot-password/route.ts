
import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import nodemailer from "nodemailer";
import { renderCollegeEmail } from "@/lib/emailTemplate";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { enforceTurnstile } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ipLimit = await enforceRateLimit("otpSendIp", getClientIp(request));
    if (!ipLimit.success) {
      return rateLimitResponse(
        ipLimit,
        "Too many password reset requests. Please try again later."
      );
    }

    const body = await request.json();
    const { email, turnstileToken } = body;

    const captchaError = await enforceTurnstile(request, turnstileToken, "forgot_password");
    if (captchaError) return captchaError;

    // 1. Validate email input
    if (!email || typeof email !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter your registered email address.",
        },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter your registered email address.",
        },
        { status: 400 }
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    const emailLimit = await enforceRateLimit("otpSendEmail", `reset:${cleanEmail}`);
    if (!emailLimit.success) {
      return rateLimitResponse(
        emailLimit,
        "Too many password reset requests for this email. Please wait before trying again."
      );
    }

    // 2. Find student by email
    const student = await prisma.student.findUnique({
      where: {
        email: cleanEmail,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        status: true,
      },
    });

    // Generic response prevents account enumeration
    const genericResponse = {
      success: true,
      message:
        "If an account exists with this email address, a password reset link has been sent.",
    };

    // 3. Only ACTIVE students can reset password
    if (!student || student.status !== "ACTIVE") {
      return NextResponse.json(genericResponse, {
        status: 200,
      });
    }

    // 4. Generate secure random token
    const rawToken = crypto.randomBytes(32).toString("hex");

    // 5. Hash token before storing in database
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    // 6. Token expires in 15 minutes
    const resetTokenExpiry = new Date(
      Date.now() + 15 * 60 * 1000
    );

    // 7. Store hashed token and expiry
    await prisma.student.update({
      where: {
        id: student.id,
      },
      data: {
        resetToken: hashedToken,
        resetTokenExpiry,
      },
    });

    // 8. Resolve application URL
    const configuredAppUrl =
      process.env.APP_URL?.trim();

    const appUrl = (
      configuredAppUrl || "https://geckcollegehelpdesk.vercel.app"
    ).replace(/\/+$/, "");

    // 9. Build reset link using raw token
    const resetLink =
      `${appUrl}/student/reset-password` +
      `?token=${encodeURIComponent(rawToken)}`;

    // 10. Configure Gmail SMTP
    const smtpUser = process.env.EMAIL_SERVER_USER?.trim();

    const smtpPassword =
      process.env.EMAIL_SERVER_PASSWORD
        ?.replace(/\s+/g, "")
        .trim();

    if (!smtpUser || !smtpPassword) {
      console.error(
        "Forgot Password Error: SMTP credentials are missing."
      );

      return NextResponse.json(
        {
          success: false,
          message: "Unable to process your password reset request.",
        },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPassword,
      },
    });

    // 11. Send password reset email
    const appDeepLink = `geckhelpdesk://reset-password?token=${encodeURIComponent(rawToken)}`;
    await transporter.sendMail({
      from: process.env.EMAIL_FROM?.trim() || smtpUser,
      to: student.email,
      subject: "Password Reset Request — Student Portal | GEC Kishanganj",
      html: renderCollegeEmail({
        portalLabel: "Student Portal · Security",
        heading: "Reset Your Password",
        recipientName: student.fullName,
        accent: "student",
        introHtml:
          "We received a request to reset the password for your <strong>GEC Kishanganj Student Portal</strong> account. Use the button below to choose a strong new password.",
        ctaLabel: "Reset Password",
        ctaUrl: resetLink,
        appDeepLink,
        appDeepLinkLabel: "Open directly in GECK Android App →",
        showFallbackUrl: true,
        bodyNoteHtml:
          "This single-use link expires in <strong>15 minutes</strong>. On Android, tapping the button opens the GECK app automatically if installed.",
        footerSecurityNote:
          "If you did not request a password reset, you can safely disregard this email — your account remains protected.",
      }),
    });

    // 12. Return generic success response
    return NextResponse.json(genericResponse, {
      status: 200,
    });
  } catch (error) {
    console.error("Forgot Password API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process your password reset request.",
      },
      { status: 500 }
    );
  }
}

/**
 * Escape user-controlled text before inserting it into HTML.
 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
