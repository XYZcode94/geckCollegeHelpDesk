import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";

import prisma from "@/lib/prisma";
import { validatePassword } from "@/lib/passwordValidator";
import { enforceTurnstile } from "@/lib/turnstile";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const captchaError = await enforceTurnstile(request, body?.turnstileToken, "reset_password");
    if (captchaError) return captchaError;

    const token =
      typeof body.token === "string" ? body.token.trim() : "";

    // Supports both frontend field names:
    // password and newPassword
    const newPassword =
      typeof body.password === "string"
        ? body.password
        : typeof body.newPassword === "string"
          ? body.newPassword
          : "";

    // 1. Validate required fields
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Reset token is required.",
        },
        { status: 400 }
      );
    }

    if (!newPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "New password is required.",
        },
        { status: 400 }
      );
    }

    // 2. Validate password strength
    const { isValid, errors } = validatePassword(newPassword);

    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          message:
            errors?.[0] ||
            "Password does not meet strength requirements.",
          errors,
        },
        { status: 400 }
      );
    }

    // 3. Hash the raw token before database lookup
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // 4. Find a student with a valid, non-expired reset token
    const student = await prisma.student.findFirst({
      where: {
        resetToken: hashedToken,
        resetTokenExpiry: {
          gte: new Date(),
        },
      },
      select: {
        id: true,
        email: true,
        status: true,
      },
    });

    // 5. Reject invalid or expired tokens
    if (!student) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This password reset link is invalid or has expired.",
        },
        { status: 400 }
      );
    }

    // 6. Reject inactive student accounts
    if (student.status !== "ACTIVE") {
      return NextResponse.json(
        {
          success: false,
          message:
            "This student account is inactive. Please contact administration.",
        },
        { status: 403 }
      );
    }

    // 7. Hash the new password
    const passwordHash = await bcrypt.hash(newPassword, 12);

    // 8. Save the new password and atomically consume the reset token
    const consumed = await prisma.student.updateMany({
      where: {
        id: student.id,
        resetToken: hashedToken,
        status: "ACTIVE",
        resetTokenExpiry: {
          gte: new Date(),
        },
      },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    if (consumed.count === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "This password reset link is invalid or has already been used.",
        },
        { status: 400 }
      );
    }

    // 9. Return success response
    return NextResponse.json(
      {
        success: true,
        message:
          "Password reset successfully. You can now log in.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Reset Password API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to reset password. Please try again later.",
      },
      { status: 500 }
    );
  }
}