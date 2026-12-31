import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyOTP } from "@/lib/otpUtils";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { enforceTurnstile } from "@/lib/turnstile";
import { createPendingApplication } from "@/lib/applicationService";
import {
  evaluateDuplicateConflict,
  validateRegistrationInput,
} from "@/lib/studentRegistration";
import {
  checkWhatsAppReadiness,
  normalizePhoneNumber,
  phoneOtpKey,
  resolvePhoneVerificationPolicy,
  verifyPhoneVerificationToken,
} from "@/lib/whatsappOtp";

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

    const rawBody = body as Record<string, unknown>;
    const captchaError = await enforceTurnstile(request, rawBody.turnstileToken, "student_signup");
    if (captchaError) return captchaError;

    const email = String(rawBody.email ?? "").trim().toLowerCase();
    const otp = String(rawBody.otp ?? "").trim();
    const rawPhone = String(rawBody.phone ?? "").trim();
    const phoneOtp = String(rawBody.phoneOtp ?? "").trim();
    const phoneVerificationToken = String(rawBody.phoneVerificationToken ?? "").trim();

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

    // 1. Validate full registration input & duplicate conflicts BEFORE consuming any OTP
    const preValidation = validateRegistrationInput(rawBody, {
      requireOtp: true,
      requireEmergencyContact: false,
      requirePassword: true,
    });
    if (!preValidation.valid || !preValidation.data) {
      return NextResponse.json(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: preValidation.message || "Please fix the highlighted registration fields.",
          fieldErrors: preValidation.fieldErrors,
          firstErrorField: preValidation.firstErrorField,
          firstErrorStep: preValidation.firstErrorStep,
        },
        { status: 400 }
      );
    }

    const [existingStudent, existingApp] = await Promise.all([
      prisma.student.findFirst({
        where: {
          OR: [
            { regNo: preValidation.data.regNo },
            { rollNo: preValidation.data.rollNo },
            { email: preValidation.data.email },
          ],
        },
        select: { regNo: true, rollNo: true, email: true, phone: true },
      }),
      prisma.pendingApplication.findFirst({
        where: {
          OR: [
            { regNo: preValidation.data.regNo },
            { rollNo: preValidation.data.rollNo },
            { email: preValidation.data.email },
          ],
        },
        select: {
          applicationRef: true,
          regNo: true,
          rollNo: true,
          email: true,
          phone: true,
          status: true,
          reRegistrationBlocked: true,
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const dup = evaluateDuplicateConflict({
      input: {
        regNo: preValidation.data.regNo,
        rollNo: preValidation.data.rollNo,
        email: preValidation.data.email,
        phone: preValidation.data.phone,
      },
      existingStudent,
      existingApplication: existingApp,
    });
    if (dup.conflict) {
      return NextResponse.json(
        {
          success: false,
          code: dup.code || "DUPLICATE_CONFLICT",
          message: dup.message || "Duplicate registration details found.",
          fieldErrors: dup.fieldErrors,
          firstErrorField: dup.firstErrorField,
          firstErrorStep: dup.firstErrorStep,
        },
        { status: 409 }
      );
    }

    // 2. Validate phone verification status (single-use jti checked atomically inside DB tx)
    let normalizedPhone: string | null = null;
    let phoneVerified = false;
    let phoneVerifiedAt: Date | null = null;
    let phoneVerificationJti: string | null = null;
    let phoneVerificationExpiresAt: Date | null = null;
    const extraWarnings: string[] = [];

    if (rawPhone) {
      const checked = normalizePhoneNumber(rawPhone);
      if (!checked.valid) {
        return NextResponse.json(
          {
            success: false,
            code: "VALIDATION_ERROR",
            message: checked.message,
            fieldErrors: { phone: checked.message },
            firstErrorField: "phone",
            firstErrorStep: 2,
          },
          { status: 400 }
        );
      }
      normalizedPhone = checked.digits;

      if (phoneVerificationToken) {
        const tokenCheck = await verifyPhoneVerificationToken(
          phoneVerificationToken,
          normalizedPhone
        );
        if (!tokenCheck.valid) {
          return NextResponse.json(
            {
              success: false,
              code: "PHONE_VERIFICATION_INVALID",
              message: tokenCheck.message,
              fieldErrors: { phoneOtp: tokenCheck.message },
              firstErrorField: "phoneOtp",
              firstErrorStep: 4,
            },
            { status: 400 }
          );
        }
        // Fast pre-check before consuming email OTP (atomic insert still enforces uniqueness inside tx)
        const alreadyConsumed = await prisma.consumedPhoneVerificationToken.findUnique({
          where: { jti: tokenCheck.jti },
          select: { jti: true },
        });
        if (alreadyConsumed) {
          return NextResponse.json(
            {
              success: false,
              code: "PHONE_TOKEN_REUSED",
              message: "This phone verification token has already been used. Please verify your phone again.",
              fieldErrors: {
                phoneOtp: "Phone verification token already used. Please request a new WhatsApp OTP.",
              },
              firstErrorField: "phoneOtp",
              firstErrorStep: 4,
            },
            { status: 400 }
          );
        }
        phoneVerified = true;
        phoneVerifiedAt = tokenCheck.verifiedAt;
        phoneVerificationJti = tokenCheck.jti;
        phoneVerificationExpiresAt = tokenCheck.expiresAt;
      } else if (phoneOtp) {
        const phoneLimit = await enforceRateLimit("otpVerifyPhone", normalizedPhone);
        if (!phoneLimit.success) {
          return rateLimitResponse(
            phoneLimit,
            "Too many phone verification attempts. Please try again later."
          );
        }
        const pResult = await verifyOTP(phoneOtpKey(normalizedPhone), phoneOtp);
        if (!pResult.success) {
          return NextResponse.json(
            {
              success: false,
              code: "INVALID_PHONE_OTP",
              message: pResult.message,
              fieldErrors: { phoneOtp: pResult.message },
              firstErrorField: "phoneOtp",
              firstErrorStep: 4,
            },
            { status: 400 }
          );
        }
        phoneVerified = true;
        phoneVerifiedAt = new Date();
      } else {
        // Server enforces OPTIONAL vs REQUIRED based on live WhatsApp session readiness
        const readiness = await checkWhatsAppReadiness();
        const policy = resolvePhoneVerificationPolicy({
          phoneProvided: true,
          whatsappAvailable: readiness.available,
          mode: readiness.mode,
        });

        if (policy.blocked) {
          return NextResponse.json(
            {
              success: false,
              code: "WHATSAPP_REQUIRED_UNAVAILABLE",
              mode: policy.mode,
              message: policy.message,
              fieldErrors: { phoneOtp: policy.message },
              firstErrorField: "phoneOtp",
              firstErrorStep: 4,
            },
            { status: 503 }
          );
        }

        if (policy.required) {
          return NextResponse.json(
            {
              success: false,
              code: "PHONE_OTP_REQUIRED",
              mode: policy.mode,
              message: "Please verify your phone number via WhatsApp OTP before submitting.",
              fieldErrors: {
                phoneOtp: "Please verify your phone number via WhatsApp OTP before submitting.",
              },
              firstErrorField: "phoneOtp",
              firstErrorStep: 4,
            },
            { status: 400 }
          );
        }

        // OPTIONAL mode + WhatsApp unavailable: allow registration, keep phone UNVERIFIED
        phoneVerified = false;
        phoneVerifiedAt = null;
        extraWarnings.push(
          "Your phone number was saved as Unverified because WhatsApp OTP service was temporarily unavailable."
        );
      }
    }

    // 3. Email OTP verification is ALWAYS mandatory and consumed ONLY after all pre-checks pass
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

    const result = await createPendingApplication(rawBody, {
      skipOtp: true,
      requireEmergencyContact: false,
      emailVerified: true,
      emailVerifiedAt: new Date(),
      phoneVerified,
      phoneVerifiedAt,
      phoneVerificationJti,
      phoneVerificationExpiresAt,
      extraWarnings,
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
        message: phoneVerified
          ? "Application submitted with verified email and phone for staff verification."
          : rawPhone
            ? "Application submitted with verified email. Your phone number is saved as Unverified pending verification."
            : "Application submitted for staff verification. Your account will be created after approval.",
        application: result.application,
        accountCreated: false,
        emailVerified: true,
        phoneVerified,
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
