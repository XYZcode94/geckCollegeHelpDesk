import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/mailer";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      email,
    } = body;

    if (!email?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter your registered email address.",
        },
        {
          status: 400,
        }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        {
          status: 400,
        }
      );
    }

    const student = await prisma.student.findUnique({
      where: {
        email: cleanEmail,
      },
    });

    const genericResponse = {
      success: true,
      message:
        "If an account exists with this email address, a password reset link has been sent.",
    };

    if (!student) {
      return NextResponse.json(
        genericResponse,
        {
          status: 200,
        }
      );
    }

    const rawToken = crypto
      .randomBytes(32)
      .toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const resetPasswordExpires = new Date(
      Date.now() + 30 * 60 * 1000
    );

    await prisma.student.update({
      where: {
        id: student.id,
      },
      data: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires,
      },
    });

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000";

    const resetUrl =
      `${appUrl}/student/reset-password?token=${rawToken}`;

    await sendPasswordResetEmail(
      student.email,
      resetUrl
    );

    return NextResponse.json(
      genericResponse,
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error(
      "Forgot Password Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to process your password reset request.",
      },
      {
        status: 500,
      }
    );
  }
}