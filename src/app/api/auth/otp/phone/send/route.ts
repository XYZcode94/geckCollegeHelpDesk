import { NextResponse } from "next/server";
import { generateSecureOTP, saveOTP } from "@/lib/otpUtils";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { enforceTurnstile } from "@/lib/turnstile";
import {
  getPhoneOtpMode,
  normalizePhoneNumber,
  phoneOtpKey,
  resolvePhoneVerificationPolicy,
  sendWhatsAppOTP,
} from "@/lib/whatsappOtp";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ipLimit = await enforceRateLimit("otpSendIp", getClientIp(request));
    if (!ipLimit.success) {
      return rateLimitResponse(
        ipLimit,
        "Too many verification code requests from this IP. Please try again later."
      );
    }

    const body = await request.json().catch(() => null);
    const captchaError = await enforceTurnstile(request, body?.turnstileToken, "phone_otp_send");
    if (captchaError) return captchaError;

    const normalized = normalizePhoneNumber(body?.phone);
    if (!normalized.valid) {
      return NextResponse.json(
        { success: false, code: "INVALID_PHONE", message: normalized.message },
        { status: 400 }
      );
    }

    const phoneLimit = await enforceRateLimit("otpSendPhone", normalized.digits);
    if (!phoneLimit.success) {
      return rateLimitResponse(
        phoneLimit,
        "Too many WhatsApp verification codes requested for this number. Please wait before retrying."
      );
    }

    const otp = generateSecureOTP(6);
    const sendResult = await sendWhatsAppOTP(
      normalized.digits,
      otp,
      "GEC Kishanganj — Phone Verification"
    );

    if (!sendResult.success) {
      const mode = getPhoneOtpMode();
      const policy = resolvePhoneVerificationPolicy({
        phoneProvided: true,
        whatsappAvailable: false,
        mode,
      });
      return NextResponse.json(
        {
          success: false,
          code: sendResult.unavailable ? "WHATSAPP_UNAVAILABLE" : "WHATSAPP_DELIVERY_FAILED",
          mode,
          whatsappAvailable: false,
          canSkip: sendResult.unavailable ? policy.canSkip : false,
          status: sendResult.status,
          message: sendResult.unavailable ? policy.message : sendResult.message,
        },
        { status: sendResult.unavailable ? 503 : 400 }
      );
    }

    // Store hashed OTP ONLY after WhatsApp delivery succeeds
    await saveOTP(phoneOtpKey(normalized.digits), otp, 10);

    return NextResponse.json({
      success: true,
      mode: getPhoneOtpMode(),
      whatsappAvailable: true,
      phone: normalized.display,
      message: `Verification code sent to ${normalized.display} on WhatsApp.`,
    });
  } catch (error) {
    console.error("[WhatsApp OTP Send Error]:", error instanceof Error ? error.message : "Unknown");
    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_ERROR",
        message: "Unable to dispatch WhatsApp verification code right now.",
      },
      { status: 500 }
    );
  }
}
