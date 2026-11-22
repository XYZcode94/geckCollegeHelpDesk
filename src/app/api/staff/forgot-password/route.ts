import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import nodemailer from "nodemailer";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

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
      html: `
        <div style="
          font-family: -apple-system, BlinkMacSystemFont,
            'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          max-width: 520px;
          margin: auto;
          padding: 32px 24px;
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          background-color: #ffffff;
        ">
          <div style="margin-bottom: 20px;">
            <span style="
              font-size: 11px;
              font-weight: 700;
              letter-spacing: 0.1em;
              text-transform: uppercase;
              color: #0284c7;
            ">
              GEC KISHANGANJ • STAFF PORTAL
            </span>

            <h2 style="
              color: #0f172a;
              font-size: 22px;
              font-weight: 800;
              margin: 4px 0 0 0;
            ">
              Reset Your Account Password
            </h2>
          </div>

          <p style="
            color: #475569;
            font-size: 14px;
            line-height: 1.6;
            margin: 0 0 20px 0;
          ">
            Hello <strong>${escapeHtml(staff.fullName)}</strong> (Employee ID: ${escapeHtml(staff.employeeId || "N/A")}),
            <br /><br />
            We received a request to reset your password for the official Staff &amp; Faculty Portal.
            Click the button below to authorize and configure new account credentials.
          </p>

          <div style="
            text-align: center;
            margin: 28px 0;
          ">
            <a
              href="${resetLink}"
              style="
                background-color: #0284c7;
                color: #ffffff;
                text-decoration: none;
                padding: 13px 28px;
                border-radius: 12px;
                font-weight: 700;
                font-size: 13px;
                letter-spacing: 0.05em;
                display: inline-block;
              "
            >
              Reset Staff Password
            </a>
          </div>

          <p style="
            color: #64748b;
            font-size: 12px;
            line-height: 1.6;
            margin: 0 0 10px 0;
          ">
            Or paste this link directly into your browser:
            <br />
            <a
              href="${resetLink}"
              style="
                color: #0284c7;
                word-break: break-all;
                text-decoration: underline;
              "
            >
              ${resetLink}
            </a>
          </p>

          <hr style="
            border: none;
            border-top: 1px solid #e2e8f0;
            margin: 24px 0 16px 0;
          " />

          <p style="
            color: #94a3b8;
            font-size: 11px;
            line-height: 1.5;
            margin: 0;
          ">
            This link will expire in 15 minutes. If you did not initiate this request,
            please inform the college webmaster or systems administrator immediately.
          </p>
        </div>
      `,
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