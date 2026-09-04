import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || (auth.session.role !== "HOD" && auth.session.role !== "ADMIN")) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    // Identify department where staff is HOD (or fallback to primaryDepartment for admins)
    const staff = await prisma.staff.findUnique({
      where: { id: auth.session.staffId },
      include: {
        headedDepartment: true,
        primaryDepartment: true,
      },
    });

    const department = staff?.headedDepartment || staff?.primaryDepartment;
    const departmentName = department?.name || staff?.department;

    if (!departmentName) {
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
              { primaryDepartmentId: department?.id },
              { department: departmentName },
            ],
            status: "ACTIVE",
          },
        }),
        department?.id
          ? prisma.facultyDepartment.count({
              where: { departmentId: department.id },
            })
          : 0,
        prisma.student.count({
          where: {
            department: {
              contains: departmentName,
              mode: "insensitive",
            },
            status: "ACTIVE",
          },
        }),
        prisma.grievanceTicket.count({
          where: {
            OR: [
              { assignedTo: auth.session.staffId },
              {
                category: "ACADEMIC",
                context: { contains: departmentName, mode: "insensitive" },
              },
            ],
            status: { in: ["PENDING", "IN_PROGRESS"] },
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
          { assignedTo: auth.session.staffId },
          {
            category: "ACADEMIC",
            context: { contains: departmentName, mode: "insensitive" },
          },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    return NextResponse.json({
      success: true,
      data: {
        department: {
          id: department?.id || null,
          name: departmentName,
          code: department?.code || departmentName.slice(0, 4).toUpperCase(),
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