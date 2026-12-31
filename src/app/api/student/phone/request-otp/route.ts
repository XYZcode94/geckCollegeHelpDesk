import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getStudentSession } from "@/lib/auth";
import { generateSecureOTP } from "@/lib/otpUtils";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import {
  getPhoneOtpMode,
  normalizePhoneNumber,
  sendWhatsAppOTP,
} from "@/lib/whatsappOtp";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ipLimit = await enforceRateLimit("otpSendIp", getClientIp(req));
    if (!ipLimit.success) {
      return rateLimitResponse(
        ipLimit,
        "Too many verification code requests. Please try again later."
      );
    }

    const session = await getStudentSession(req);
    if (!session || !session.studentId) {
      return NextResponse.json(
        { success: false, message: "Please log in to verify or change your phone number." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => null);
    const currentPassword =
      typeof body?.currentPassword === "string" ? body.currentPassword : "";
    const normalized = normalizePhoneNumber(body?.newPhone ?? body?.phone);
    if (!normalized.valid) {
      return NextResponse.json(
        { success: false, code: "INVALID_PHONE", message: normalized.message },
        { status: 400 }
      );
    }

    if (!currentPassword) {
      return NextResponse.json(
        {
          success: false,
          code: "STEP_UP_REQUIRED",
          message: "Please confirm your current password before changing or verifying your phone number.",
        },
        { status: 400 }
      );
    }

    const studentLimit = await enforceRateLimit(
      "otpSendPhone",
      `student:${session.studentId}`
    );
    if (!studentLimit.success) {
      return rateLimitResponse(
        studentLimit,
        "Too many phone verification requests. Please wait before retrying."
      );
    }

    const phoneLimit = await enforceRateLimit("otpSendPhone", normalized.digits);
    if (!phoneLimit.success) {
      return rateLimitResponse(
        phoneLimit,
        "Too many verification codes sent to this number. Please wait before retrying."
      );
    }

    const student = await prisma.student.findUnique({
      where: { id: session.studentId },
      select: {
        id: true,
        status: true,
        phone: true,
        phoneVerified: true,
        passwordHash: true,
      },
    });

    if (!student || student.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Active student account not found." },
        { status: 401 }
      );
    }

    const passwordOk = await bcrypt.compare(currentPassword, student.passwordHash);
    if (!passwordOk) {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_PASSWORD",
          message: "Current password is incorrect. Phone change was not initiated.",
        },
        { status: 403 }
      );
    }

    // Check if already identical AND already verified
    const existingNormalized = student.phone ? normalizePhoneNumber(student.phone) : null;
    if (
      existingNormalized?.valid &&
      existingNormalized.digits === normalized.digits &&
      student.phoneVerified
    ) {
      return NextResponse.json(
        { success: false, message: "This phone number is already verified on your account." },
        { status: 400 }
      );
    }

    const otp = generateSecureOTP(6);
    const sendResult = await sendWhatsAppOTP(
      normalized.digits,
      otp,
      "GEC Kishanganj — Phone Update Verification"
    );

    if (!sendResult.success) {
      return NextResponse.json(
        {
          success: false,
          code: sendResult.unavailable ? "WHATSAPP_UNAVAILABLE" : "WHATSAPP_DELIVERY_FAILED",
          mode: getPhoneOtpMode(),
          whatsappAvailable: false,
          message: sendResult.message,
        },
        { status: sendResult.unavailable ? 503 : 400 }
      );
    }

    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.phoneChangeRequest.upsert({
      where: { studentId: student.id },
      update: {
        newPhone: normalized.display,
        otpHash,
        attempts: 0,
        expiresAt,
      },
      create: {
        studentId: student.id,
        newPhone: normalized.display,
        otpHash,
        attempts: 0,
        expiresAt,
      },
    });

    return NextResponse.json({
      success: true,
      phone: normalized.display,
      message: `Verification code sent to ${normalized.display} on WhatsApp.`,
    });
  } catch (error) {
    console.error("phone request-otp error:", error instanceof Error ? error.message : "Unknown");
    return NextResponse.json(
      { success: false, message: "Failed to process phone verification request." },
      { status: 500 }
    );
  }
}
