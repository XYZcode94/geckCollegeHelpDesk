import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { recordUserSession } from "@/lib/sessionDevices";
import prisma from "@/lib/prisma";
import { getJwtSecret, isMobileBearerRequested } from "@/lib/auth";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { enforceTurnstile } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ipLimit = await enforceRateLimit("adminLoginIp", getClientIp(req));
    if (!ipLimit.success) {
      return rateLimitResponse(ipLimit, "Too many login attempts. Please try again later.");
    }

    const body = await req.json().catch(() => null);

    if (!body || !body.identifier || !body.password) {
      return NextResponse.json(
        { success: false, message: "Identifier and password are required." },
        { status: 400 }
      );
    }

    const captchaError = await enforceTurnstile(req, body.turnstileToken, "admin_login");
    if (captchaError) return captchaError;

    const { identifier, password } = body;
    const cleanIdentifier = String(identifier).trim();

    const accountLimit = await enforceRateLimit("adminLoginAccount", cleanIdentifier.toLowerCase());
    if (!accountLimit.success) {
      return rateLimitResponse(
        accountLimit,
        "Too many login attempts for this account. Please try again later."
      );
    }

    // 1. Fetch user by email or employee ID supporting both ADMIN and SUPER_ADMIN
    const admin = await prisma.staff.findFirst({
      where: {
        OR: [
          { email: cleanIdentifier.toLowerCase() },
          { employeeId: cleanIdentifier.toUpperCase() },
        ],
        role: { in: ["ADMIN", "SUPER_ADMIN"] as any },
      },
    });

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials or unauthorized access." },
        { status: 401 }
      );
    }

    // 2. Prevent suspended or inactive administrators from authenticating
    if (admin.status && admin.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: `Account access has been ${admin.status.toLowerCase()}. Contact root administration.` },
        { status: 403 }
      );
    }

    // 3. Verify bcrypt hash against schema passwordHash column
    const isValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials or unauthorized access." },
        { status: 401 }
      );
    }

    // 4. Record active device session & create cryptographically signed token
    const sid = await recordUserSession(admin.id, "ADMIN", req);
    const token = await new SignJWT({
      id: admin.id,
      employeeId: admin.employeeId,
      email: admin.email,
      role: admin.role,
      fullName: admin.fullName,
      ...(sid ? { sid } : {}),
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("24h")
      .sign(getJwtSecret());

    // 5. Set secure HTTP-only cookie
    const cookieStore = await cookies();
    cookieStore.set("admin_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });

    // 6. Return payload for immediate client hydration
    return NextResponse.json({
      success: true,
      message: "Authenticated successfully.",
      ...(isMobileBearerRequested(req) ? { accessToken: token, tokenType: "Bearer" } : {}),
      admin: {
        id: admin.id,
        employeeId: admin.employeeId,
        fullName: admin.fullName,
        email: admin.email,
        role: admin.role,
        designation: admin.designation,
      },
    });
  } catch (error: any) {
    console.error("Admin Login Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error during authentication." },
      { status: 500 }
    );
  }
}