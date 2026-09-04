import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { validatePassword } from "@/lib/passwordValidator";
import {
  getStaffSession,
  createStaffSession,
  type StaffRoleType,
} from "@/lib/auth";

const ROLE_ROUTE_MAP: Record<string, string> = {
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
  ADMIN: "/staff/dashboard",
};

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);

    if (!body || typeof body.currentPassword !== "string" || typeof body.newPassword !== "string") {
      return NextResponse.json(
        { success: false, message: "Both current and new passwords are required." },
        { status: 400 }
      );
    }

    const { currentPassword, newPassword } = body;

    if (!currentPassword.trim() || !newPassword.trim()) {
      return NextResponse.json(
        { success: false, message: "Passwords cannot be empty." },
        { status: 400 }
      );
    }

    // 1. Identify staff from the cryptographically signed session cookie
    const session = await getStaffSession();
    if (!session?.staffId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in again." },
        { status: 401 }
      );
    }

    const staff = await prisma.staff.findUnique({
      where: { id: session.staffId },
      select: {
        id: true,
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

    // 2. Verify current password
    const isCurrentValid = await bcrypt.compare(currentPassword, staff.passwordHash);
    if (!isCurrentValid) {
      return NextResponse.json(
        { success: false, message: "Current password does not match." },
        { status: 400 }
      );
    }

    // 3. Prevent reusing the current password
    const isSamePassword = await bcrypt.compare(newPassword, staff.passwordHash);
    if (isSamePassword) {
      return NextResponse.json(
        { success: false, message: "New password cannot be the same as your current password." },
        { status: 400 }
      );
    }

    // 4. Validate new password strength
    const { isValid, errors } = validatePassword(newPassword);
    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          message: errors?.[0] || "Password does not meet strength requirements.",
          errors,
        },
        { status: 400 }
      );
    }

    // 5. Update password and remove mustChangePassword flag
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
        mustChangePassword: true,
      },
    });

    // 6. Re-issue cryptographically signed JWT session cookie
    await createStaffSession({
      staffId: updatedStaff.id,
      employeeId: updatedStaff.employeeId,
      email: updatedStaff.email,
      fullName: updatedStaff.fullName,
      role: updatedStaff.role as StaffRoleType,
      department: updatedStaff.department,
      mustChangePassword: false,
    });

    // 7. Resolve dynamic destination based on role
    const redirectUrl = ROLE_ROUTE_MAP[updatedStaff.role] || "/staff/dashboard";

    return NextResponse.json({
      success: true,
      message: "Password updated successfully. Redirecting to your workspace...",
      redirectUrl,
      staff: updatedStaff,
    });
  } catch (error) {
    console.error("Set password error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}