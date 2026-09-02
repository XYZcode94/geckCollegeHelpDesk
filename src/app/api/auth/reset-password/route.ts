import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { validatePassword } from "@/lib/passwordValidator";

export async function POST(request: Request) {
  try {
    const { token, newPassword } = await request.json();

    if (!token || typeof token !== "string") {
      return NextResponse.json(
        { success: false, message: "Reset token is required." },
        { status: 400 }
      );
    }

    if (!newPassword || typeof newPassword !== "string") {
      return NextResponse.json(
        { success: false, message: "New password is required." },
        { status: 400 }
      );
    }

    // 1. Validate password strength
    const { isValid, errors } = validatePassword(newPassword);
    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          message: errors[0] || "Password does not meet strength requirements.",
          errors,
        },
        { status: 400 }
      );
    }

    // 2. Hash incoming rawToken with SHA-256 to compare against DB hash
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // 3. Look up student using schema field resetToken
    const student = await prisma.student.findUnique({
      where: { resetToken: hashedToken },
    });

    if (!student || !student.resetTokenExpiry) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired reset token." },
        { status: 400 }
      );
    }

    // 4. Check expiration
    if (new Date() > student.resetTokenExpiry) {
      await prisma.student.update({
        where: { id: student.id },
        data: {
          resetToken: null,
          resetTokenExpiry: null,
        },
      });

      return NextResponse.json(
        {
          success: false,
          message: "Reset token has expired. Please request a new one.",
        },
        { status: 400 }
      );
    }

    // 5. Hash new password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    // 6. Save new password and clear token fields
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
        message: "Password updated successfully. You can now log in.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Reset Password API Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}