import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { GrievanceStatus } from "@prisma/client";

const ALLOWED_ROLES = ["HOD", "ADMIN", "SUPER_ADMIN"];

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staffId = auth.session.staffId || auth.session.id;

    // Identify department where staff is HOD
    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
      include: {
        headedDepartment: true,
        primaryDepartment: true,
      },
    });

    const department = staff?.headedDepartment || staff?.primaryDepartment;
    const departmentName = department?.name || staff?.department;

    if (!departmentName && auth.session.role === "HOD") {
      return NextResponse.json(
        { success: false, message: "No assigned department found for this HOD." },
        { status: 404 }
      );
    }

    // 1. Fetch Counts & Metrics
    const [facultyCount, sharedFacultyCount, studentCount, pendingTicketsCount, subjectsCount] =
      await Promise.all([
        prisma.staff.count({
          where: {
            OR: [
              ...(department?.id ? [{ primaryDepartmentId: department.id }] : []),
              ...(departmentName ? [{ department: departmentName }] : []),
            ],
            status: "ACTIVE",
          },
        }),
        department?.id
          ? prisma.facultyDepartment.count({
              where: { departmentId: department.id },
            })
          : 0,
        departmentName
          ? prisma.student.count({
              where: {
                department: {
                  contains: departmentName,
                  mode: "insensitive",
                },
                status: "ACTIVE",
              },
            })
          : 0,
        prisma.grievanceTicket.count({
          where: {
            OR: [
              { assignedTo: staffId },
              ...(departmentName
                ? [
                    {
                      category: "ACADEMIC",
                      context: { contains: departmentName, mode: "insensitive" as const },
                    },
                  ]
                : []),
            ],
            status: { in: [GrievanceStatus.PENDING, GrievanceStatus.IN_PROGRESS] },
          },
        }),
        department?.id
          ? prisma.subject.count({
              where: { departmentId: department.id },
            })
          : 0,
      ]);

    // 2. Fetch Recent Department Grievances
    const recentTickets = await prisma.grievanceTicket.findMany({
      where: {
        OR: [
          { assignedTo: staffId },
          ...(departmentName
            ? [
                {
                  category: "ACADEMIC",
                  context: { contains: departmentName, mode: "insensitive" as const },
                },
              ]
            : []),
        ],
      },
      include: {
        assignedStaff: {
          select: {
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
      take: 5,
    });

    return NextResponse.json({
      success: true,
      data: {
        department: {
          id: department?.id || null,
          name: departmentName || "Institutional Administration",
          code: department?.code || (departmentName ? departmentName.slice(0, 4).toUpperCase() : "ADMIN"),
        },
        metrics: {
          facultyCount,
          sharedFacultyCount,
          studentCount,
          pendingTicketsCount,
          subjectsCount,
        },
        recentTickets,
      },
    });
  } catch (error) {
    console.error("HOD Overview API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}