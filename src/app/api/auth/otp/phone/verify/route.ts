import { NextResponse } from "next/server";
import { isValidOTPFormat, normalizeOTP, verifyOTP } from "@/lib/otpUtils";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { enforceTurnstile } from "@/lib/turnstile";
import {
  normalizePhoneNumber,
  phoneOtpKey,
  signPhoneVerificationToken,
} from "@/lib/whatsappOtp";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ipLimit = await enforceRateLimit("otpVerifyIp", getClientIp(request));
    if (!ipLimit.success) {
      return rateLimitResponse(
        ipLimit,
        "Too many verification attempts. Please try again later."
      );
    }

    const body = await request.json().catch(() => null);
    const captchaError = await enforceTurnstile(request, body?.turnstileToken, "phone_otp_verify");
    if (captchaError) return captchaError;

    const normalized = normalizePhoneNumber(body?.phone);
    if (!normalized.valid) {
      return NextResponse.json(
        { success: false, code: "INVALID_PHONE", message: normalized.message },
        { status: 400 }
      );
    }

    const otp = normalizeOTP(String(body?.otp ?? ""));
    if (!isValidOTPFormat(otp, 6)) {
      return NextResponse.json(
        { success: false, code: "INVALID_OTP", message: "Please enter the 6-character WhatsApp OTP." },
        { status: 400 }
      );
    }

    const phoneLimit = await enforceRateLimit("otpVerifyPhone", normalized.digits);
    if (!phoneLimit.success) {
      return rateLimitResponse(
        phoneLimit,
        "Too many verification attempts for this phone number. Please try again later."
      );
    }

    // Strictly namespaced under phone:<digits> so email OTPs cannot verify phones
    const result = await verifyOTP(phoneOtpKey(normalized.digits), otp);
    if (!result.success) {
      return NextResponse.json(
        { success: false, code: "INVALID_OTP", message: result.message },
        { status: 400 }
      );
    }

    const verifiedAtIso = new Date().toISOString();
    const phoneVerificationToken = await signPhoneVerificationToken(
      normalized.digits,
      verifiedAtIso
    );

    return NextResponse.json({
      success: true,
      phone: normalized.display,
      phoneVerified: true,
      phoneVerifiedAt: verifiedAtIso,
      phoneVerificationToken,
      message: "Phone number verified successfully via WhatsApp.",
    });
  } catch (error) {
    console.error("[WhatsApp OTP Verify Error]:", error instanceof Error ? error.message : "Unknown");
    return NextResponse.json(
      { success: false, code: "INTERNAL_ERROR", message: "Failed to verify WhatsApp OTP." },
      { status: 500 }
    );
  }
}
