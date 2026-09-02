import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { validatePassword } from "@/lib/passwordValidator";

export async function POST(req: Request) {
  try {
    const { currentPassword, newPassword } = await req.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, message: "Both current and new passwords are required." },
        { status: 400 }
      );
    }

    // 1. Identify staff from the session cookie
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("staff_session")?.value;

    if (!sessionCookie) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in again." },
        { status: 401 }
      );
    }

    let staffId: string | null = null;
    try {
      const parsed = JSON.parse(sessionCookie);
      staffId = parsed.id;
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid session format." },
        { status: 401 }
      );
    }

    const staff = await prisma.staff.findUnique({
      where: { id: staffId! },
    });

    if (!staff || staff.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Staff account not found or deactivated." },
        { status: 401 }
      );
    }

    // 2. Verify temporary / current password
    const isCurrentValid = await bcrypt.compare(currentPassword, staff.passwordHash);
    if (!isCurrentValid) {
      return NextResponse.json(
        { success: false, message: "Current temporary password does not match." },
        { status: 400 }
      );
    }

    // 3. Validate new password strength
    const { isValid, errors } = validatePassword(newPassword);
    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          message: errors[0] || "Password does not meet strength requirements.",
          errors,
        },
        { status: 400 }
      );
    }

    // 4. Update password and remove mustChangePassword flag
    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(newPassword, salt);

    const updatedStaff = await prisma.staff.update({
      where: { id: staff.id },
      data: {
        passwordHash: newHash,
        mustChangePassword: false,
      },
    });

    // 5. Update session cookie to reflect changed status
    const updatedSession = {
      id: updatedStaff.id,
      fullName: updatedStaff.fullName,
      email: updatedStaff.email,
      employeeId: updatedStaff.employeeId,
      department: updatedStaff.department,
      designation: updatedStaff.designation,
      role: updatedStaff.role,
      mustChangePassword: false,
    };

    cookieStore.set("staff_session", JSON.stringify(updatedSession), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return NextResponse.json({
      success: true,
      message: "Password set successfully. Redirecting to Staff Dashboard...",
      staff: updatedSession,
    });
  } catch (error: any) {
    console.error("Set password error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}