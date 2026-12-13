import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUnifiedAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    // 1. Authenticate administrative session (cookie or Bearer)
    const adminPayload = await getUnifiedAdminSession(req);

    if (!adminPayload) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Administrative session missing or invalid." },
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