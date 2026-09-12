import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

const ALLOWED_ROLES = ["FACULTY", "HOD", "ADMIN", "SUPER_ADMIN"];

export async function GET(request: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staffId = auth.session.staffId || auth.session.id;
    const { searchParams } = new URL(request.url);
    const selectedSemester = searchParams.get("semester");

    // Fetch faculty's primary and shared departments
    const faculty = await prisma.staff.findUnique({
      where: { id: staffId },
      include: {
        primaryDepartment: true,
        facultyDepartments: { include: { department: true } },
        teachingSubjects: { include: { subject: true } },
      },
    });

    if (!faculty) {
      return NextResponse.json({ success: false, message: "Faculty not found." }, { status: 404 });
    }

    const assignedDepts: string[] = [];
    if (faculty.primaryDepartment?.name) assignedDepts.push(faculty.primaryDepartment.name);
    if (faculty.department && !assignedDepts.includes(faculty.department)) assignedDepts.push(faculty.department);
    faculty.facultyDepartments.forEach((fd) => {
      if (!assignedDepts.includes(fd.department.name)) {
        assignedDepts.push(fd.department.name);
      }
    });

    const isSystemAdmin = auth.session.role === "ADMIN" || auth.session.role === "SUPER_ADMIN";

    const whereCondition: any = {
      status: "ACTIVE",
    };

    if (!isSystemAdmin && assignedDepts.length > 0) {
      whereCondition.department = { in: assignedDepts };
    }

    if (selectedSemester && !isNaN(Number(selectedSemester))) {
      whereCondition.currentSemester = Number(selectedSemester);
    }

    const students = await prisma.student.findMany({
      where: whereCondition,
      select: {
        id: true,
        rollNo: true,
        regNo: true,
        fullName: true,
        email: true,
        department: true,
        branch: true,
        currentSemester: true,
        academicYear: true,
      },
      orderBy: [{ currentSemester: "asc" }, { rollNo: "asc" }],
    });

    return NextResponse.json({
      success: true,
      data: {
        departments: assignedDepts,
        subjects: faculty.teachingSubjects.map((ts) => ({
          id: ts.subject.id,
          code: ts.subject.code,
          name: ts.subject.name,
          semester: ts.subject.semester,
        })),
        students,
      },
    });
  } catch (error) {
    console.error("Faculty Classes API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}