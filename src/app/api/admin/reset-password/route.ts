import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import prisma from "@/lib/prisma";
import {
  hashAdminResetToken,
  isAdminRecoveryRole,
} from "@/lib/admin-password-recovery";
import { validatePassword } from "@/lib/passwordValidator";
import { enforceTurnstile } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const turnstileToken =
      body && typeof body === "object" && "turnstileToken" in body
        ? (body as Record<string, unknown>).turnstileToken
        : undefined;
    const captchaError = await enforceTurnstile(request, turnstileToken, "reset_password");
    if (captchaError) return captchaError;
    const token =
      body && typeof body === "object" && "token" in body &&
      typeof body.token === "string"
        ? body.token.trim()
        : "";
    const password =
      body && typeof body === "object" && "password" in body &&
      typeof body.password === "string"
        ? body.password
        : "";

    if (!/^[a-f\d]{64}$/i.test(token)) {
      return NextResponse.json(
        { success: false, message: "A valid, unexpired reset link is required." },
        { status: 400 }
      );
    }

    const validation = validatePassword(password);
    if (!validation.isValid) {
      return NextResponse.json(
        {
          success: false,
          message: validation.errors[0],
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    const resetToken = hashAdminResetToken(token);
    const admin = await prisma.staff.findFirst({
      where: {
        resetToken,
        resetTokenExpiry: { gt: new Date() },
        role: { in: ["ADMIN", "SUPER_ADMIN"] },
        status: "ACTIVE",
      },
      select: { id: true, role: true },
    });

    if (!admin || !isAdminRecoveryRole(admin.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "This password reset link is invalid or has expired.",
        },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const consumed = await prisma.staff.updateMany({
      where: {
        id: admin.id,
        resetToken,
        resetTokenExpiry: { gt: new Date() },
        role: { in: ["ADMIN", "SUPER_ADMIN"] },
        status: "ACTIVE",
      },
      data: {
        passwordHash,
        mustChangePassword: false,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    if (consumed.count !== 1) {
      return NextResponse.json(
        {
          success: false,
          message: "This password reset link is invalid or has expired.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Password reset successfully. You can now sign in to the Admin Portal.",
    });
  } catch (error) {
    console.error(
      "Admin Reset Password API Error:",
      error instanceof Error ? error.message : "Unknown password reset error."
    );
    return NextResponse.json(
      { success: false, message: "Unable to reset your password. Please try again later." },
      { status: 500 }
    );
  }
}
