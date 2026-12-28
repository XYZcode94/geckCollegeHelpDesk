import { NextResponse } from "next/server";
import { verifyOTP } from "@/lib/otpUtils";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { createPendingApplication } from "@/lib/applicationService";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ipLimit = await enforceRateLimit("otpVerifyIp", getClientIp(request));
    if (!ipLimit.success) {
      return rateLimitResponse(
        ipLimit,
        "Too many registration attempts. Please try again later."
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, code: "BAD_REQUEST", message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const email = String(body.email ?? "").trim().toLowerCase();
    const otp = String(body.otp ?? "").trim();

    if (!email || !otp) {
      return NextResponse.json(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: !email ? "Email address is required." : "Email verification OTP is required.",
          fieldErrors: {
            ...(!email ? { email: "Email address is required." } : {}),
            ...(!otp ? { otp: "Please enter the email verification OTP." } : {}),
          },
          firstErrorField: !email ? "email" : "otp",
          firstErrorStep: !email ? 2 : 4,
        },
        { status: 400 }
      );
    }

    const emailLimit = await enforceRateLimit("otpVerifyEmail", email);
    if (!emailLimit.success) {
      return rateLimitResponse(
        emailLimit,
        "Too many verification attempts for this email. Please try again later."
      );
    }

    const otpResult = await verifyOTP(email, otp);
    if (!otpResult.success) {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_OTP",
          message: otpResult.message,
          fieldErrors: { otp: otpResult.message },
          firstErrorField: "otp",
          firstErrorStep: 4,
        },
        { status: 400 }
      );
    }

    const result = await createPendingApplication(body as Record<string, unknown>, {
      skipOtp: true,
      requireEmergencyContact: false,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          success: false,
          code: result.code,
          message: result.message,
          fieldErrors: result.fieldErrors,
          firstErrorField: result.firstErrorField,
          firstErrorStep: result.firstErrorStep,
        },
        { status: result.status }
      );
    }

    // Explicitly NO active Student account or login session token issued here.
    return NextResponse.json(
      {
        success: true,
        message:
          "Application submitted for staff verification. Your account will be created after approval.",
        application: result.application,
        accountCreated: false,
        warnings: result.warnings,
        emailStatus: result.emailStatus,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Student Application POST Error:", error);
    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_ERROR",
        message: "Unable to submit registration application right now.",
      },
      { status: 500 }
    );
  }
}
