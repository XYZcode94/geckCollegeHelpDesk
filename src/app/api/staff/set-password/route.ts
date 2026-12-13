import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { validatePassword } from "@/lib/passwordValidator";
import { getBearerToken, getJwtSecret, isMobileBearerRequested } from "@/lib/auth";
import {
  getStaffSession,
  createStaffSession,
  type StaffRoleType,
} from "@/lib/auth";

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
  if (
    dept.includes("estate") ||
    dept.includes("maintenance") ||
    dept.includes("facility")
  ) {
    return "/staff/estate/dashboard";
  }
  return ROLE_ROUTE_MAP[role] || "/staff/dashboard";
}

// Fallback cookie parser for raw incoming request headers
function getRawCookie(cookieHeader: string | null, key: string): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${key}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const { identifier, currentPassword, newPassword, tempToken: bodyTempToken } = body || {};

    if (
      !currentPassword ||
      !newPassword ||
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string"
    ) {
      return NextResponse.json(
        { success: false, message: "Both current and new passwords are required." },
        { status: 400 }
      );
    }

    if (!currentPassword.trim() || !newPassword.trim()) {
      return NextResponse.json(
        { success: false, message: "Passwords cannot be empty." },
        { status: 400 }
      );
    }

    // 1. Resolve Staff Identity via Multi-Source Token Inspection (Cookie -> Raw Header -> Body Payload)
    const cookieStore = await cookies();
    const rawHeaders = req.headers.get("cookie");

    const bearerToken = await getBearerToken(req);

    const tempToken =
      cookieStore.get("staff_temp_token")?.value ||
      getRawCookie(rawHeaders, "staff_temp_token") ||
      bodyTempToken ||
      bearerToken;

    const sessionToken =
      cookieStore.get("staff_session")?.value ||
      getRawCookie(rawHeaders, "staff_session") ||
      bearerToken;

    let targetStaffId: string | null = null;

    // A. Check provisional setup token (from cookie OR body fallback)
    if (tempToken) {
      try {
        const { payload } = await jwtVerify(tempToken, getJwtSecret());
        if (payload?.staffId) {
          targetStaffId = String(payload.staffId);
        }
      } catch (err) {
        console.warn("[set-password] staff_temp_token failed verification:", err);
      }
    }

    // B. Check active staff session token fallback
    if (!targetStaffId && sessionToken) {
      try {
        const { payload } = await jwtVerify(sessionToken, getJwtSecret());
        if (payload?.staffId) {
          targetStaffId = String(payload.staffId);
        }
      } catch (err) {
        console.warn("[set-password] staff_session failed verification:", err);
      }
    }

    // C. Check helper session fallback
    if (!targetStaffId) {
      const activeSession = await getStaffSession(req);
      if (activeSession?.staffId) {
        targetStaffId = String(activeSession.staffId);
      }
    }

    if (!targetStaffId) {
      return NextResponse.json(
        {
          success: false,
          message: "Setup session expired or invalid. Please log in again.",
        },
        { status: 401 }
      );
    }

    const staff = await prisma.staff.findUnique({
      where: { id: targetStaffId },
      select: {
        id: true,
        employeeId: true,
        fullName: true,
        email: true,
        role: true,
        department: true,
        status: true,
        passwordHash: true,
      },
    });

    if (!staff || staff.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Staff account not found or deactivated." },
        { status: 401 }
      );
    }

    // 2. Anti-Hijack Guard: Match explicit employee identity if passed
    const cleanIdentifier = String(identifier || "").trim().toLowerCase();
    if (
      cleanIdentifier &&
      staff.email.toLowerCase() !== cleanIdentifier &&
      staff.employeeId.toLowerCase() !== cleanIdentifier
    ) {
      return NextResponse.json(
        { success: false, message: "Employee credential mismatch." },
        { status: 403 }
      );
    }

    // 3. Verify Current / Temporary Password
    const isCurrentValid = await bcrypt.compare(currentPassword, staff.passwordHash);
    if (!isCurrentValid) {
      return NextResponse.json(
        { success: false, message: "Current/temporary password does not match." },
        { status: 400 }
      );
    }

    // 4. Prevent Reusing Current Password
    const isSamePassword = await bcrypt.compare(newPassword, staff.passwordHash);
    if (isSamePassword) {
      return NextResponse.json(
        {
          success: false,
          message: "New password cannot be the same as your current/temporary password.",
        },
        { status: 400 }
      );
    }

    // 5. Validate Password Strength
    const { isValid, errors } = validatePassword(newPassword);
    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          message: errors?.[0] || "Password does not meet institutional strength requirements.",
          errors,
        },
        { status: 400 }
      );
    }

    // 6. Commit Permanent Password to Database
    const newHash = await bcrypt.hash(newPassword, 10);

    const updatedStaff = await prisma.staff.update({
      where: { id: staff.id },
      data: {
        passwordHash: newHash,
        mustChangePassword: false,
      },
      select: {
        id: true,
        employeeId: true,
        email: true,
        fullName: true,
        role: true,
        department: true,
        designation: true,
        hostelScope: true,
        mustChangePassword: true,
      },
    });

    // 7. Establish Permanent Session & Resolve Dashboard
    const redirectUrl = resolveStaffDashboard(updatedStaff.role, updatedStaff.department);

    const permanentToken = await createStaffSession({
      staffId: updatedStaff.id,
      employeeId: updatedStaff.employeeId,
      email: updatedStaff.email,
      fullName: updatedStaff.fullName,
      role: updatedStaff.role as StaffRoleType,
      department: updatedStaff.department,
      hostelScope: updatedStaff.hostelScope || undefined,
      mustChangePassword: false,
    });

    const response = NextResponse.json({
      success: true,
      message: "Permanent password configured successfully. Redirecting...",
      redirectUrl,
      ...(isMobileBearerRequested(req)
        ? { accessToken: permanentToken, tokenType: "Bearer" }
        : {}),
      staff: updatedStaff,
    });

    // Purge temporary provisional token
    response.cookies.set("staff_temp_token", "", {
      path: "/",
      expires: new Date(0),
      maxAge: 0,
    });

    return response;
  } catch (error: unknown) {
    console.error("[set-password] Server Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error while updating password." },
      { status: 500 }
    );
  }
}