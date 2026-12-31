import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { enforceTurnstile } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { token, password, turnstileToken } = await request.json();

    const captchaError = await enforceTurnstile(request, turnstileToken, "reset_password");
    if (captchaError) return captchaError;

    if (!token || typeof token !== "string") {
      return NextResponse.json(
        { success: false, message: "A valid reset token is required." },
        { status: 400 }
      );
    }

    if (!password || typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    // Hash the raw token sent by user to match the stored SHA-256 hash
    const hashedToken = crypto
      .createHash("sha256")
      .update(token.trim())
      .digest("hex");

    // Locate the staff member by active token and verify expiration
    const staff = await prisma.staff.findFirst({
      where: {
        resetToken: hashedToken,
        role: {
          notIn: ["ADMIN", "SUPER_ADMIN"],
        },
        resetTokenExpiry: {
          gt: new Date(),
        },
      },
    });

    if (!staff) {
      return NextResponse.json(
        {
          success: false,
          message: "Reset link is invalid or has expired. Please request a new one.",
        },
        { status: 400 }
      );
    }

    // Hash the new password with bcrypt
    const passwordHash = await bcrypt.hash(password, 10);

    // Save new password and invalidate token
    await prisma.staff.update({
      where: { id: staff.id },
      data: {
        passwordHash,
        mustChangePassword: false,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Password has been successfully reset. Please log in with your new password.",
    });
  } catch (error) {
    console.error(
      "Staff Reset Password API Error:",
      error instanceof Error ? error.message : "Unknown password reset error."
    );
    return NextResponse.json(
      { success: false, message: "Internal server error. Could not reset password." },
      { status: 500 }
    );
  }
}