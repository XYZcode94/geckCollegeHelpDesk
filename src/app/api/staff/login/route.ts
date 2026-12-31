import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import prisma from "@/lib/prisma";
import { createStaffSession, getJwtSecret, isMobileBearerRequested, type StaffRoleType } from "@/lib/auth";
import { recordUserSession } from "@/lib/sessionDevices";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { enforceTurnstile } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

const ROLE_ROUTE_MAP: Record<string, string> = {
  SUPER_ADMIN: "/admin",
  ADMIN: "/admin",
  WEBMASTER: "/staff/webmaster/dashboard",
  HOD: "/staff/hod/dashboard",
  FACULTY: "/staff/faculty/dashboard",
  LIBRARIAN: "/staff/librarian/dashboard",
  WARDEN: "/staff/hostel/dashboard",
  HOSTEL_INCHARGE: "/staff/hostel/dashboard",
  MESS_INCHARGE: "/staff/hostel/dashboard",
  LAB_ASSISTANT: "/staff/lab/dashboard",
  REGISTRAR: "/staff/registrar/dashboard",
  DEAN: "/staff/dean/dashboard",
  CLERK: "/staff/registrar/dashboard",
  ACCOUNTANT: "/staff/accounts/dashboard",
  ACCOUNTANT_CLERK: "/staff/accounts/dashboard",
  GUARD: "/staff/security/dashboard",
  SECURITY: "/staff/security/dashboard",
  OTHER: "/staff/dashboard",
  STAFF: "/staff/dashboard",
};

function resolveStaffDashboard(role: string, department?: string | null): string {
  const dept = (department || "").toLowerCase();

  // Route Estate & Maintenance personnel to their dedicated workspace
  if (
    dept.includes("estate") ||
    dept.includes("maintenance") ||
    dept.includes("facility")
  ) {
    return "/staff/estate/dashboard";
  }

  return ROLE_ROUTE_MAP[role] || "/staff/dashboard";
}

export async function POST(req: Request) {
  try {
    const ipLimit = await enforceRateLimit("staffLoginIp", getClientIp(req));
    if (!ipLimit.success) {
      return rateLimitResponse(ipLimit, "Too many login attempts. Please try again later.");
    }

    const body = await req.json().catch(() => null);

    if (!body?.identifier || !body?.password) {
      return NextResponse.json(
        { success: false, message: "Employee ID or Email and password are required." },
        { status: 400 }
      );
    }

    const captchaError = await enforceTurnstile(req, body.turnstileToken, "staff_login");
    if (captchaError) return captchaError;

    const { identifier, password } = body;
    const cleanIdentifier = String(identifier).trim();

    const accountLimit = await enforceRateLimit("staffLoginAccount", cleanIdentifier.toLowerCase());
    if (!accountLimit.success) {
      return rateLimitResponse(
        accountLimit,
        "Too many login attempts for this account. Please try again later."
      );
    }

    // 1. Locate staff by exact Employee ID or Email
    const staff = await prisma.staff.findFirst({
      where: {
        OR: [
          { employeeId: cleanIdentifier.toUpperCase() },
          { email: cleanIdentifier.toLowerCase() },
        ],
      },
    });

    if (!staff) {
      return NextResponse.json(
        { success: false, message: "Invalid Employee ID / Email or password." },
        { status: 401 }
      );
    }

    // 2. Account Status Check
    if (staff.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "This account has been deactivated. Please contact administrator." },
        { status: 403 }
      );
    }

    // 3. Verify Password
    const isPasswordValid = await bcrypt.compare(password, staff.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, message: "Invalid Employee ID / Email or password." },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();

    // 4. MANDATORY TEMPORARY PASSWORD CHECK
    if (staff.mustChangePassword) {
      const tempToken = await new SignJWT({
        staffId: String(staff.id),
        email: staff.email,
        scope: "PROVISIONAL_PASSWORD_RESET",
      })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("15m")
        .sign(getJwtSecret());

      const cookieStore = await cookies();

      // Write cookie
      cookieStore.set("staff_temp_token", tempToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 15 * 60,
      });

      cookieStore.delete("staff_session");

      return NextResponse.json({
        success: true,
        message: "Provisional authentication verified. Permanent password setup required.",
        mustChangePassword: true,
        redirectUrl: "/staff/set-password",
        tempToken, // <--- RETURN TOKEN IN BODY
      });
    }

    // 5. STANDARD LOGIN: Permanent password already set
    // Clear provisional token if present
    cookieStore.delete("staff_temp_token");

    const sid = await recordUserSession(staff.id, "STAFF", req);
    const staffToken = await createStaffSession({
      staffId: staff.id,
      employeeId: staff.employeeId,
      email: staff.email,
      fullName: staff.fullName,
      role: staff.role as StaffRoleType,
      department: staff.department,
      hostelScope: staff.hostelScope || undefined,
      mustChangePassword: false,
      sid,
    });

    const targetDashboard = resolveStaffDashboard(staff.role, staff.department);

    return NextResponse.json({
      success: true,
      message: "Authentication successful.",
      mustChangePassword: false,
      redirectUrl: targetDashboard,
      ...(isMobileBearerRequested(req)
        ? { accessToken: staffToken, tokenType: "Bearer" }
        : {}),
      user: {
        id: staff.id,
        employeeId: staff.employeeId,
        fullName: staff.fullName,
        email: staff.email,
        role: staff.role,
        department: staff.department,
        designation: staff.designation,
        hostelScope: staff.hostelScope,
      },
    });
  } catch (error: unknown) {
    console.error("Staff Authentication Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error during staff authentication." },
      { status: 500 }
    );
  }
}