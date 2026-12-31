import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { createStudentSession, isMobileBearerRequested } from "@/lib/auth";
import { recordUserSession } from "@/lib/sessionDevices";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { enforceTurnstile } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ipLimit = await enforceRateLimit("loginIp", getClientIp(request));
    if (!ipLimit.success) {
      return rateLimitResponse(ipLimit, "Too many login attempts. Please try again later.");
    }

    const body = await request.json();
    const { identifier, password, turnstileToken } = body;

    const captchaError = await enforceTurnstile(request, turnstileToken, "student_login");
    if (captchaError) return captchaError;

    if (!identifier || typeof identifier !== "string" || !password || typeof password !== "string") {
      return NextResponse.json(
        { success: false, message: "Please provide valid credentials." },
        { status: 400 }
      );
    }

    const cleanId = identifier.trim();

    const accountLimit = await enforceRateLimit("loginAccount", cleanId.toLowerCase());
    if (!accountLimit.success) {
      return rateLimitResponse(
        accountLimit,
        "Too many login attempts for this account. Please try again later."
      );
    }

    // 1. Find Student by Reg No, Roll No, OR Email
    const student = await prisma.student.findFirst({
      where: {
        OR: [
          { regNo: cleanId.toUpperCase() },
          { rollNo: cleanId.toUpperCase() },
          { email: { equals: cleanId.toLowerCase(), mode: "insensitive" } },
        ],
      },
    });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials." },
        { status: 401 }
      );
    }

    // 2. Check Account Status (Prevent blocked/suspended logins)
    if (student.status && student.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Your account is inactive. Please contact the administrative desk." },
        { status: 403 }
      );
    }

    // 3. Verify Password Hash
    const isPasswordValid = await bcrypt.compare(password, student.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials." },
        { status: 401 }
      );
    }

    // 4. Record active device session & create HTTP-Only Cookie / Bearer JWT
    const sid = await recordUserSession(student.id, "STUDENT", request);
    const sessionToken = await createStudentSession(student.id, student.email, sid);

    // 5. Return safe payload (Strictly excluding passwordHash, resetToken, etc.)
    return NextResponse.json(
      {
        success: true,
        message: "Login successful.",
        ...(isMobileBearerRequested(request)
          ? { accessToken: sessionToken, tokenType: "Bearer" }
          : {}),
        student: {
          id: student.id,
          fullName: student.fullName,
          regNo: student.regNo,
          rollNo: student.rollNo,
          email: student.email,
          department: student.department,
          branch: student.branch,
          currentSemester: student.currentSemester,
          profileImage: student.profileImage,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Student Login API Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}