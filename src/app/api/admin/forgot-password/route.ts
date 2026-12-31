import { NextResponse } from "next/server";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { renderCollegeEmail } from "@/lib/emailTemplate";

import prisma from "@/lib/prisma";
import { hashAdminResetToken } from "@/lib/admin-password-recovery";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { enforceTurnstile } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

const genericResponse = {
  success: true,
  message:
    "If an active admin account exists with this email address, a password reset link has been sent.",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export async function POST(request: Request) {
  try {
    const ipLimit = await enforceRateLimit("adminLoginIp", getClientIp(request));
    if (!ipLimit.success) {
      return rateLimitResponse(
        ipLimit,
        "Too many admin password reset requests. Please try again later."
      );
    }

    const body: unknown = await request.json();
    const turnstileToken =
      body && typeof body === "object" && "turnstileToken" in body
        ? (body as Record<string, unknown>).turnstileToken
        : undefined;
    const captchaError = await enforceTurnstile(request, turnstileToken, "forgot_password");
    if (captchaError) return captchaError;
    const email =
      body && typeof body === "object" && "email" in body &&
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const emailLimit = await enforceRateLimit("otpSendEmail", `admin-reset:${email}`);
    if (!emailLimit.success) {
      return rateLimitResponse(
        emailLimit,
        "Too many admin password reset requests for this email. Please wait before trying again."
      );
    }

    const smtpUser = process.env.EMAIL_SERVER_USER?.trim();
    const smtpPassword = process.env.EMAIL_SERVER_PASSWORD
      ?.replace(/\s+/g, "")
      .trim();

    if (!smtpUser || !smtpPassword) {
      console.error("Admin Forgot Password Error: SMTP credentials are missing.");
      return NextResponse.json(
        { success: false, message: "Unable to process your password reset request." },
        { status: 500 }
      );
    }

    const admin = await prisma.staff.findFirst({
      where: {
        email,
        role: { in: ["ADMIN", "SUPER_ADMIN"] },
        status: "ACTIVE",
      },
      select: {
        id: true,
        fullName: true,
        email: true,
      },
    });

    if (!admin) {
      return NextResponse.json(genericResponse);
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const resetToken = hashAdminResetToken(rawToken);
    const now = new Date();
    const resetTokenExpiry = new Date(now.getTime() + 15 * 60 * 1000);

    const claimed = await prisma.staff.updateMany({
      where: {
        id: admin.id,
        role: { in: ["ADMIN", "SUPER_ADMIN"] },
        status: "ACTIVE",
        OR: [
          { resetTokenExpiry: null },
          { resetTokenExpiry: { lte: now } },
        ],
      },
      data: { resetToken, resetTokenExpiry },
    });

    if (claimed.count !== 1) {
      return NextResponse.json(genericResponse);
    }

    const appUrl = (
      process.env.APP_URL?.trim() || "https://geckcollegehelpdesk.vercel.app"
    ).replace(/\/+$/, "");
    const resetLink =
      `${appUrl}/admin/reset-password?token=` +
      encodeURIComponent(rawToken);
    const safeName = escapeHtml(admin.fullName);

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: smtpUser, pass: smtpPassword },
    });

    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM?.trim() || smtpUser,
        to: admin.email,
        subject: "Admin Password Reset Request | GEC Kishanganj",
        html: renderCollegeEmail({
          portalLabel: "Admin IAM Portal · Security",
          heading: "Reset Your Admin Password",
          recipientName: admin.fullName,
          accent: "admin",
          introHtml:
            "We received a request to reset your administrator credentials on the <strong>GEC Kishanganj College Helpdesk</strong>.",
          ctaLabel: "Reset Admin Password",
          ctaUrl: resetLink,
          showFallbackUrl: true,
          footerSecurityNote:
            "This single-use administrator link expires in 15 minutes. If you did not initiate this request, review your admin security logs immediately.",
        }),
      });
    } catch (error) {
      console.error(
        "Admin Forgot Password Email Error:",
        error instanceof Error ? error.message : "Unknown email delivery error."
      );
    }

    return NextResponse.json(genericResponse);
  } catch (error) {
    console.error(
      "Admin Forgot Password API Error:",
      error instanceof Error ? error.message : "Unknown request processing error."
    );
    return NextResponse.json(
      { success: false, message: "Unable to process your password reset request." },
      { status: 500 }
    );
  }
}
