import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      token,
      password,
    } = body;

    if (!token || !password) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Reset token and new password are required.",
        },
        {
          status: 400,
        }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password must contain at least 8 characters.",
        },
        {
          status: 400,
        }
      );
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const student = await prisma.student.findFirst({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: {
          gt: new Date(),
        },
      },
    });

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This password reset link is invalid or has expired.",
        },
        {
          status: 400,
        }
      );
    }

    const passwordHash = await bcrypt.hash(
      password,
      12
    );

    await prisma.student.update({
      where: {
        id: student.id,
      },
      data: {
        passwordHash,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Password reset successfully. You can now login.",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error(
      "Reset Password Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to reset password.",
      },
      {
        status: 500,
      }
    );
  }
}