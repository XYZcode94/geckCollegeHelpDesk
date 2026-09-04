import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { createStaffSession, type StaffRoleType } from "@/lib/auth";

const ROLE_ROUTE_MAP: Record<string, string> = {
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
  OTHER: "/staff/security/dashboard",
  STAFF: "/staff/dashboard",
  ADMIN: "/admin",
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { identifier, password } = body;

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, message: "Employee ID or Email and password are required." },
        { status: 400 }
      );
    }

    const cleanIdentifier = String(identifier).trim();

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

    // 4. Create cryptographically signed session cookie
    await createStaffSession({
      staffId: staff.id,
      employeeId: staff.employeeId,
      email: staff.email,
      fullName: staff.fullName,
      role: staff.role as StaffRoleType,
      department: staff.department,
      mustChangePassword: staff.mustChangePassword,
    });

    // 5. Determine dynamic dashboard
    const roleDashboard = ROLE_ROUTE_MAP[staff.role] || "/staff/dashboard";

    return NextResponse.json({
      success: true,
      message: "Authentication successful.",
      mustChangePassword: staff.mustChangePassword,
      redirectUrl: staff.mustChangePassword ? "/staff/set-password" : roleDashboard,
      user: {
        id: staff.id,
        employeeId: staff.employeeId,
        fullName: staff.fullName,
        email: staff.email,
        role: staff.role,
        department: staff.department,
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