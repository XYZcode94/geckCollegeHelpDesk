import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const startTime = Date.now();
  const checks: Record<string, any> = {
    database: "UNKNOWN",
    secrets: "UNKNOWN",
    entities: {},
  };

  try {
    // 1. Check Session Secrets configuration
    const hasAdminSecret = Boolean(process.env.ADMIN_SESSION_SECRET);
    const hasStaffSecret = Boolean(process.env.STAFF_SESSION_SECRET);
    const hasStudentSecret = Boolean(process.env.STUDENT_SESSION_SECRET);

    checks.secrets = {
      adminSessionConfigured: hasAdminSecret,
      staffSessionConfigured: hasStaffSecret,
      studentSessionConfigured: hasStudentSecret,
      allSecretsPresent: hasAdminSecret && hasStaffSecret && hasStudentSecret,
    };

    // 2. Query Live Database & Latency
    const [staffCount, studentCount, deptCount, ticketCount, bookCount, hostelCount] =
      await Promise.all([
        prisma.staff.count(),
        prisma.student.count(),
        prisma.department.count(),
        prisma.grievanceTicket.count(),
        prisma.libraryBook.count(),
        prisma.hostel.count(),
      ]);

    const latencyMs = Date.now() - startTime;
    checks.database = {
      status: "HEALTHY",
      latencyMs,
    };

    checks.entities = {
      staff: staffCount,
      students: studentCount,
      departments: deptCount,
      tickets: ticketCount,
      libraryBooks: bookCount,
      hostels: hostelCount,
    };

    return NextResponse.json(
      {
        status: "OPERATIONAL",
        timestamp: new Date().toISOString(),
        system: "College Help Desk & Staff Portal",
        checks,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Health Check Error:", error);
    return NextResponse.json(
      {
        status: "DEGRADED",
        timestamp: new Date().toISOString(),
        error: error.message || "Database connectivity issue",
        checks: {
          ...checks,
          database: "FAILED",
        },
      },
      { status: 503 }
    );
  }
}