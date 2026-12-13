import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getStaffSession, createStaffSession, type StaffRoleType } from "@/lib/auth";
import { validatePassword } from "@/lib/passwordValidator";

export async function PATCH(req: Request) {
  try {
    const session = await getStaffSession(req);
    const staffId = session?.staffId || (session as any)?.id;

    if (!staffId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in again." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const { currentPassword, newPassword } = body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword.trim() ||
      !newPassword.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Both current and new passwords are required." },
        { status: 400 }
      );
    }

    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
      select: {
        id: true,
        employeeId: true,
        email: true,
        fullName: true,
        role: true,
        department: true,
        passwordHash: true,
        status: true,
      },
    });

    if (!staff || !staff.passwordHash || staff.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Staff account not found or inactive." },
        { status: 404 }
      );
    }

    // 1. Verify current password
    const isMatch = await bcrypt.compare(currentPassword, staff.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: "Current password does not match." },
        { status: 400 }
      );
    }

    // 2. Prevent setting the same password
    const isSamePassword = await bcrypt.compare(newPassword, staff.passwordHash);
    if (isSamePassword) {
      return NextResponse.json(
        { success: false, message: "New password cannot be the same as your current password." },
        { status: 400 }
      );
    }

    // 3. Password complexity policy validation
    const { isValid, errors } = validatePassword(newPassword);
    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          message: errors?.[0] || "Password does not satisfy complexity requirements.",
          errors,
        },
        { status: 400 }
      );
    }

    // 4. Update hash and clear any pending initialization requirements
    const newHash = await bcrypt.hash(newPassword, 10);
    await prisma.staff.update({
      where: { id: staffId },
      data: {
        passwordHash: newHash,
        mustChangePassword: false,
      },
    });

    // 5. Re-issue updated JWT session token
    await createStaffSession({
      staffId: staff.id,
      employeeId: staff.employeeId,
      email: staff.email,
      fullName: staff.fullName,
      role: staff.role as StaffRoleType,
      department: staff.department,
      mustChangePassword: false,
    });

    return NextResponse.json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Password PATCH Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}