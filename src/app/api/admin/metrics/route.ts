import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "college_super_secure_jwt_secret_key_2026"
);

export async function GET() {
  try {
    // 1. Authenticate administrative session
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Administrative session missing." },
        { status: 401 }
      );
    }

    let adminPayload: any;
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      adminPayload = payload;
    } catch {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Invalid or expired admin session." },
        { status: 401 }
      );
    }

    // Support both ADMIN and SUPER_ADMIN roles
    const allowedRoles = ["ADMIN", "SUPER_ADMIN"];
    if (!allowedRoles.includes(adminPayload.role)) {
      return NextResponse.json(
        { success: false, message: "Forbidden: Super Administrator authority required." },
        { status: 403 }
      );
    }

    // 2. Query verified metrics from database
    const [totalStaff, activeStaff, suspendedStaff, departmentCount] = await Promise.all([
      prisma.staff.count(),
      prisma.staff.count({ where: { status: "ACTIVE" } }),
      prisma.staff.count({ where: { status: "SUSPENDED" } }),
      prisma.department.count(),
    ]);

    // 3. Return sanitized metrics payload
    return NextResponse.json(
      {
        success: true,
        metrics: {
          totalStaff,
          activeStaff,
          suspendedStaff,
          departmentCount,
          systemStatus: "Operational",
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("IAM Metrics Fetch Error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to load directory metrics." },
      { status: 500 }
    );
  }
}