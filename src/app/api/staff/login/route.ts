import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { identifier, password } = await req.json();

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, message: "Email or Employee ID and password are required." },
        { status: 400 }
      );
    }

    const cleanIdentifier = identifier.trim();

    // 1. Locate staff by email or employee ID
    const staff = await prisma.staff.findFirst({
      where: {
        OR: [
          { email: cleanIdentifier.toLowerCase() },
          { employeeId: cleanIdentifier.toUpperCase() },
        ],
      },
    });

    if (!staff) {
      return NextResponse.json(
        { success: false, message: "Invalid staff credentials or account does not exist." },
        { status: 401 }
      );
    }

    // 2. Enforce Role and Status guards
    if (staff.role !== "STAFF" && staff.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Access restricted: Staff role required." },
        { status: 403 }
      );
    }

    if (staff.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Your staff account has been deactivated. Contact Admin." },
        { status: 403 }
      );
    }

    // 3. Verify bcrypt hash
    const isValid = await bcrypt.compare(password, staff.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { success: false, message: "Incorrect password. Please verify credentials." },
        { status: 401 }
      );
    }

    // 4. Build Staff Session Payload
    const sessionPayload = {
      id: staff.id,
      fullName: staff.fullName,
      email: staff.email,
      employeeId: staff.employeeId,
      department: staff.department,
      designation: staff.designation,
      role: staff.role,
      mustChangePassword: staff.mustChangePassword,
    };

    // 5. Store session cookie
    const cookieStore = await cookies();
    cookieStore.set("staff_session", JSON.stringify(sessionPayload), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return NextResponse.json({
      success: true,
      message: "Staff authentication successful.",
      mustChangePassword: staff.mustChangePassword,
      staff: sessionPayload,
    });
  } catch (error: any) {
    console.error("Staff Login Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error during staff authentication." },
      { status: 500 }
    );
  }
}