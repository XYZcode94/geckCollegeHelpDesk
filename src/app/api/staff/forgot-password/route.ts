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
          message: "Please enter your registered staff email address.",
        },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter your registered staff email address.",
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

    const emailLimit = await enforceRateLimit("otpSendEmail", `staff-reset:${cleanEmail}`);
    if (!emailLimit.success) {
      return rateLimitResponse(
        emailLimit,
        "Too many password reset requests for this email. Please wait before trying again."
      );
    }

    // 2. Find staff by email
    const staff = await prisma.staff.findUnique({
      where: {
        email: cleanEmail,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        status: true,
        employeeId: true,
      },
    });

    // Generic response prevents account enumeration
    const genericResponse = {
      success: true,
      message:
        "If an account exists with this email address, a password reset link has been sent.",
    };

    // 3. Only ACTIVE staff members can reset password
    if (
      !staff ||
      staff.status !== "ACTIVE" ||
      staff.role === "ADMIN" ||
      staff.role === "SUPER_ADMIN"
    ) {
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
    const resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000);

    // 7. Store hashed token and expiry on Staff record
    await prisma.staff.update({
      where: {
        id: staff.id,
      },
      data: {
        resetToken: hashedToken,
        resetTokenExpiry,
      },
    });

    // 8. Resolve application URL
    const configuredAppUrl = process.env.APP_URL?.trim();

    const appUrl = (
      configuredAppUrl || "https://geckcollegehelpdesk.vercel.app"
    ).replace(/\/+$/, "");

    // 9. Build reset link pointing to the staff portal
    const resetLink =
      `${appUrl}/staff/reset-password` +
      `?token=${encodeURIComponent(rawToken)}`;

    // 10. Configure Gmail SMTP
    const smtpUser = process.env.EMAIL_SERVER_USER?.trim();

    const smtpPassword = process.env.EMAIL_SERVER_PASSWORD
      ?.replace(/\s+/g, "")
      .trim();

    if (!smtpUser || !smtpPassword) {
      console.error(
        "Staff Forgot Password Error: SMTP credentials are missing."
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

    // 11. Dispatch institutional reset email
    await transporter.sendMail({
      from: process.env.EMAIL_FROM?.trim() || smtpUser,
      to: staff.email,
      subject: "Password Reset Request — Staff Portal | GEC Kishanganj",
      html: renderCollegeEmail({
        portalLabel: "Staff & Faculty Portal · Security",
        heading: "Reset Your Account Password",
        recipientName: staff.fullName,
        accent: "staff",
        introHtml:
          "We received a request to reset the password for your official <strong>GEC Kishanganj Staff &amp; Faculty Portal</strong> account. Click below to configure new credentials.",
        details: [
          { label: "Employee ID", value: staff.employeeId || "N/A", mono: true },
          { label: "Portal", value: "Staff & Faculty Helpdesk" },
        ],
        ctaLabel: "Reset Staff Password",
        ctaUrl: resetLink,
        showFallbackUrl: true,
        footerSecurityNote:
          "This single-use link expires in 15 minutes. If you did not request this reset, inform the college webmaster immediately.",
      }),
    });

    // 12. Return generic success response
    return NextResponse.json(genericResponse, {
      status: 200,
    });
  } catch (error) {
    console.error("Staff Forgot Password API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process your password reset request.",
      },
      { status: 500 }
    );
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}