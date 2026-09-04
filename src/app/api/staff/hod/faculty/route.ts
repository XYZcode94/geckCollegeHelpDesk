import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || (auth.session.role !== "HOD" && auth.session.role !== "ADMIN")) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staff = await prisma.staff.findUnique({
      where: { id: auth.session.staffId },
      include: { headedDepartment: true, primaryDepartment: true },
    });

    const department = staff?.headedDepartment || staff?.primaryDepartment;
    const departmentName = department?.name || staff?.department;

    if (!departmentName) {
      return NextResponse.json({ success: false, message: "No department assigned." }, { status: 404 });
    }

    // 1. Primary Faculty
    const primaryFaculty = await prisma.staff.findMany({
      where: {
        OR: [
          { primaryDepartmentId: department?.id },
          { department: departmentName },
        ],
        role: { in: ["FACULTY", "HOD", "LAB_ASSISTANT"] },
      },
      select: {
        id: true,
        employeeId: true,
        fullName: true,
        email: true,
        phone: true,
        designation: true,
        role: true,
        employmentType: true,
        status: true,
        teachingSubjects: {
          select: {
            subject: {
              select: { code: true, name: true, semester: true },
            },
          },
        },
      },
      orderBy: { fullName: "asc" },
    });

    // 2. Shared Faculty Teaching in this Department
    let sharedFaculty: any[] = [];
    if (department?.id) {
      const sharedRecords = await prisma.facultyDepartment.findMany({
        where: { departmentId: department.id },
        include: {
          staff: {
            select: {
              id: true,
              employeeId: true,
              fullName: true,
              email: true,
              phone: true,
              designation: true,
              role: true,
              department: true,
              employmentType: true,
              status: true,
              teachingSubjects: {
                select: {
                  subject: {
                    select: { code: true, name: true, semester: true },
                  },
                },
              },
            },
          },
        },
      });
      sharedFaculty = sharedRecords.map((r) => ({
        ...r.staff,
        isShared: true,
      }));
    }

    return NextResponse.json({
      success: true,
      data: {
        primaryFaculty: primaryFaculty.map((f) => ({ ...f, isShared: false })),
        sharedFaculty,
      },
    });
  } catch (error) {
    console.error("HOD Faculty API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}