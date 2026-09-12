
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
    await transporter.sendMail({
      from:
        process.env.EMAIL_FROM?.trim() || smtpUser,

      to: student.email,

      subject:
        "Password Reset Request — Student Portal | GEC Kishanganj",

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
              color: #d97706;
            ">
              GEC KISHANGANJ
            </span>

            <h2 style="
              color: #0f172a;
              font-size: 22px;
              font-weight: 800;
              margin: 4px 0 0 0;
            ">
              Reset Your Password
            </h2>
          </div>

          <p style="
            color: #475569;
            font-size: 14px;
            line-height: 1.6;
            margin: 0 0 20px 0;
          ">
            Hello <strong>${escapeHtml(student.fullName)}</strong>,
            <br /><br />
            We received a request to reset the password
            for your student portal account.
            Click the button below to choose a new password.
          </p>

          <div style="
            text-align: center;
            margin: 28px 0;
          ">
            <a
              href="${resetLink}"
              style="
                background-color: #d97706;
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
              Reset Password
            </a>
          </div>

          <p style="
            color: #64748b;
            font-size: 12px;
            line-height: 1.6;
            margin: 0 0 10px 0;
          ">
            Or copy and paste this link into your browser:
            <br />

            <a
              href="${resetLink}"
              style="
                color: #d97706;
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
            This link expires in 15 minutes.
            If you did not initiate this request,
            you can safely disregard this email.
          </p>

        </div>
      `,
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
