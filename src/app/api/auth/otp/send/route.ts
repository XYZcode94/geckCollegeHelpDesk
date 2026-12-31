import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateSecureOTP, saveOTP, sendOTPEmail } from "@/lib/otpUtils";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { enforceTurnstile } from "@/lib/turnstile";

export async function POST(request: Request) {
  try {
    const ipLimit = await enforceRateLimit("otpSendIp", getClientIp(request));
    if (!ipLimit.success) {
      return rateLimitResponse(
        ipLimit,
        "Too many verification code requests from this IP. Please try again later."
      );
    }

    const { email, fullName, regNo, rollNo, turnstileToken } = await request.json();

    const captchaError = await enforceTurnstile(request, turnstileToken, "email_otp_send");
    if (captchaError) return captchaError;

    if (!email || !fullName) {
      return NextResponse.json(
        { success: false, message: "Email and Full Name are required." },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).toLowerCase().trim();

    const emailLimit = await enforceRateLimit("otpSendEmail", cleanEmail);
    if (!emailLimit.success) {
      return rateLimitResponse(
        emailLimit,
        "Too many verification codes requested for this email. Please wait before requesting another."
      );
    }
    const cleanRegNo = regNo ? String(regNo).trim().toUpperCase() : undefined;
    const cleanRollNo = rollNo ? String(rollNo).trim().toUpperCase() : undefined;

    // Check if student already exists
    const existingStudent = await prisma.student.findFirst({
      where: {
        OR: [
          { email: cleanEmail },
          ...(cleanRegNo ? [{ regNo: cleanRegNo }] : []),
          ...(cleanRollNo ? [{ rollNo: cleanRollNo }] : []),
        ],
      },
    });

    if (existingStudent) {
      if (existingStudent.email === cleanEmail) {
        return NextResponse.json(
          { success: false, message: "This email is already registered." },
          { status: 409 }
        );
      }
      if (existingStudent.regNo === cleanRegNo) {
        return NextResponse.json(
          { success: false, message: "Registration number is already registered." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { success: false, message: "Roll number is already registered." },
        { status: 409 }
      );
    }

    const otp = generateSecureOTP(6);

    // Attempt delivery and verify existence
    const sendResult = await sendOTPEmail(cleanEmail, fullName, otp);
    if (!sendResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: sendResult.message || "Email does not exist. Please check your email ID or use another email.",
        },
        { status: 400 }
      );
    }

    // Only save OTP if email was successfully accepted by mail servers
    await saveOTP(cleanEmail, otp, 10);

    return NextResponse.json({
      success: true,
      message: `Verification code sent to ${cleanEmail}`,
    });
  } catch (error) {
    console.error("[Send OTP Route Error]:", error);
    return NextResponse.json(
      { success: false, message: "Failed to dispatch verification code. Please try again." },
      { status: 500 }
    );
  }
}