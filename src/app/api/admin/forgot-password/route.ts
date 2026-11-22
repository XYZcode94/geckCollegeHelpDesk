import { NextResponse } from "next/server";
import crypto from "crypto";
import nodemailer from "nodemailer";

import prisma from "@/lib/prisma";
import { hashAdminResetToken } from "@/lib/admin-password-recovery";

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
    const body: unknown = await request.json();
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
        html: `
          <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:32px 24px;border:1px solid #e2e8f0;border-radius:20px">
            <p style="font-size:11px;font-weight:700;letter-spacing:.1em;color:#0284c7">GEC KISHANGANJ | ADMIN PORTAL</p>
            <h2 style="color:#0f172a">Reset Your Admin Password</h2>
            <p style="color:#475569;line-height:1.6">Hello <strong>${safeName}</strong>, we received a request to reset your administrator password.</p>
            <p style="text-align:center;margin:28px 0">
              <a href="${resetLink}" style="background:#0284c7;color:#fff;text-decoration:none;padding:13px 28px;border-radius:12px;font-weight:700">Reset Admin Password</a>
            </p>
            <p style="color:#64748b;font-size:12px;line-height:1.5">This single-use link expires in 15 minutes. If you did not request this change, you can ignore this message.</p>
          </div>
        `,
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
