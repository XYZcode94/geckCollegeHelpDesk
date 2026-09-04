import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

interface DepartmentItem {
  id: string;
  name: string;
  code: string;
  isPrimary: boolean;
}

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || (auth.session.role !== "FACULTY" && auth.session.role !== "ADMIN")) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const faculty = await prisma.staff.findUnique({
      where: { id: auth.session.staffId },
      include: {
        primaryDepartment: true,
        facultyDepartments: {
          include: {
            department: true,
          },
        },
        teachingSubjects: {
          include: {
            subject: {
              include: {
                department: true,
              },
            },
          },
        },
      },
    });

    if (!faculty) {
      return NextResponse.json({ success: false, message: "Faculty record not found." }, { status: 404 });
    }

    // Explicitly typed array to resolve TS7034 / TS7005
    const departmentList: DepartmentItem[] = [];

    if (faculty.primaryDepartment) {
      departmentList.push({
        id: faculty.primaryDepartment.id,
        name: faculty.primaryDepartment.name,
        code: faculty.primaryDepartment.code,
        isPrimary: true,
      });
    }

    faculty.facultyDepartments.forEach((fd) => {
      if (!departmentList.some((d) => d.id === fd.department.id)) {
        departmentList.push({
          id: fd.department.id,
          name: fd.department.name,
          code: fd.department.code,
          isPrimary: false,
        });
      }
    });

    const subjects = faculty.teachingSubjects.map((ts) => ({
      id: ts.subject.id,
      code: ts.subject.code,
      name: ts.subject.name,
      semester: ts.subject.semester,
      department: ts.subject.department.name,
      departmentCode: ts.subject.department.code,
    }));

    const semesterList = Array.from(new Set(subjects.map((s) => s.semester)));
    const departmentNames = departmentList.map((d) => d.name);

    const [studentCount, pendingTicketCount, recentTickets] = await Promise.all([
      departmentNames.length > 0
        ? prisma.student.count({
            where: {
              department: { in: departmentNames },
              ...(semesterList.length > 0 ? { currentSemester: { in: semesterList } } : {}),
              status: "ACTIVE",
            },
          })
        : 0,
      prisma.grievanceTicket.count({
        where: {
          assignedTo: auth.session.staffId,
          status: { in: ["PENDING", "IN_PROGRESS"] },
        },
      }),
      prisma.grievanceTicket.findMany({
        where: {
          assignedTo: auth.session.staffId,
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        faculty: {
          id: faculty.id,
          fullName: faculty.fullName,
          employeeId: faculty.employeeId,
          email: faculty.email,
          designation: faculty.designation,
          employmentType: faculty.employmentType,
        },
        departments: departmentList,
        subjects,
        metrics: {
          totalSubjects: subjects.length,
          totalDepartments: departmentList.length,
          approxEnrolledStudents: studentCount,
          pendingTicketsCount: pendingTicketCount,
        },
        recentTickets,
      },
    });
  } catch (error) {
    console.error("Faculty Overview API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}