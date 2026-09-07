import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateSecureOTP, saveOTP, sendOTPEmail } from "@/lib/otpUtils";

export async function POST(request: Request) {
  try {
    const { email, fullName, regNo, rollNo } = await request.json();

    if (!email || !fullName) {
      return NextResponse.json(
        { success: false, message: "Email and Full Name are required." },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).toLowerCase().trim();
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
    saveOTP(cleanEmail, otp, 10);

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