import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { GrievanceStatus } from "@prisma/client";

const ALLOWED_ROLES = ["REGISTRAR", "DEAN", "CLERK", "ADMIN", "SUPER_ADMIN"];

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staffId = auth.session.staffId || auth.session.id;

    const [
      totalStudents,
      totalStaff,
      totalDepartments,
      activeNoticesCount,
      pendingAdminTickets,
      recentNotices,
      recentTickets,
    ] = await Promise.all([
      prisma.student.count({ where: { status: "ACTIVE" } }),
      prisma.staff.count({ where: { status: "ACTIVE" } }),
      prisma.department.count(),
      prisma.notice.count(),
      prisma.grievanceTicket.count({
        where: {
          category: { in: ["ADMINISTRATIVE", "ACADEMIC", "FACILITY", "OTHER"] },
          status: { in: [GrievanceStatus.PENDING, GrievanceStatus.IN_PROGRESS] },
        },
      }),
      prisma.notice.findMany({
        orderBy: { date: "desc" },
        take: 5,
      }),
      prisma.grievanceTicket.findMany({
        where: {
          category: { in: ["ADMINISTRATIVE", "ACADEMIC", "FACILITY", "OTHER"] },
        },
        include: {
          assignedStaff: {
            select: {
              id: true,
              fullName: true,
              designation: true,
            },
          },
          history: {
            orderBy: { createdAt: "desc" },
            take: 3,
          },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        metrics: {
          totalStudents,
          totalStaff,
          totalDepartments,
          activeNoticesCount,
          pendingAdminTickets,
        },
        recentNotices,
        recentTickets,
      },
    });
  } catch (error) {
    console.error("Registrar Overview API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}