import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["DEAN", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const [
      totalDepartments,
      totalStudents,
      totalFaculty,
      escalatedTicketsCount,
      departments,
      criticalTickets,
    ] = await Promise.all([
      prisma.department.count(),
      prisma.student.count({ where: { status: "ACTIVE" } }),
      prisma.staff.count({ where: { role: { in: ["HOD", "FACULTY", "LAB_ASSISTANT"] }, status: "ACTIVE" } }),
      prisma.grievanceTicket.count({
        where: {
          category: { in: ["ACADEMIC", "FACULTY", "ADMINISTRATIVE"] },
          urgency: "High",
          status: { in: ["PENDING", "IN_PROGRESS"] },
        },
      }),
      prisma.department.findMany({
        include: {
          hod: {
            select: {
              fullName: true,
              email: true,
              employeeId: true,
            },
          },
          _count: {
            select: {
              staff: true,
              subjects: true,
            },
          },
        },
        orderBy: { code: "asc" },
      }),
      prisma.grievanceTicket.findMany({
        where: {
          category: { in: ["ACADEMIC", "FACULTY", "ADMINISTRATIVE"] },
          urgency: "High",
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        metrics: {
          totalDepartments,
          totalStudents,
          totalFaculty,
          escalatedTicketsCount,
        },
        departments: departments.map((d) => ({
          id: d.id,
          code: d.code,
          name: d.name,
          hodName: d.hod?.fullName || "Unassigned",
          hodEmail: d.hod?.email || null,
          facultyCount: d._count.staff,
          subjectCount: d._count.subjects,
        })),
        criticalTickets,
      },
    });
  } catch (error) {
    console.error("Dean Overview API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}