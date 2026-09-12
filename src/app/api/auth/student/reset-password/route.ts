import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, password } = body;

    if (!token || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Reset token and new password are required.",
        },
        { status: 400 }
      );
    }

    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must contain at least 8 characters.",
        },
        { status: 400 }
      );
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(String(token).trim())
      .digest("hex");

    // Enforce token validity AND expiration window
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

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          message: "This password reset link is invalid or has expired.",
        },
        { status: 400 }
      );
    }

    if (student.status !== "ACTIVE") {
      return NextResponse.json(
        {
          success: false,
          message: "This student account is inactive. Please contact administration.",
        },
        { status: 403 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Atomically reset password and consume single-use token
    await prisma.student.update({
      where: { id: student.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Password reset successfully. You can now login.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Reset Password Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to reset password. Please try again later.",
      },
      { status: 500 }
    );
  }
}