import { NextResponse } from "next/server";
import {
  checkWhatsAppReadiness,
  resolvePhoneVerificationPolicy,
} from "@/lib/whatsappOtp";

export const dynamic = "force-dynamic";

/**
 * Public, non-secret status endpoint telling the signup UI whether WhatsApp
 * OTP verification is available and whether it is OPTIONAL or REQUIRED.
 * Never exposes WHATSAPP_OTP_BASE_URL, WHATSAPP_OTP_API_KEY, or WHATSAPP_OTP_SESSION_ID.
 */
export async function GET() {
  const readiness = await checkWhatsAppReadiness();
  const policyWithPhone = resolvePhoneVerificationPolicy({
    phoneProvided: true,
    whatsappAvailable: readiness.available,
    mode: readiness.mode,
  });

  return NextResponse.json(
    {
      success: true,
      mode: readiness.mode,
      whatsappAvailable: readiness.available,
      status: readiness.status,
      phoneRequiredWhenProvided: policyWithPhone.required,
      canSkipWhenUnavailable: policyWithPhone.canSkip,
      message: policyWithPhone.message,
    },
    {
      headers: {
        "Cache-Control": "no-store, must-revalidate",
      },
    }
  );
}
