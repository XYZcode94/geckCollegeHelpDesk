import { NextResponse } from "next/server";
import { getAuthorizedStaff } from "@/lib/authorization";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["HOD", "ADMIN", "SUPER_ADMIN"];
    if (
      !auth ||
      !auth.permissions.includes("timetable.view") ||
      !allowedRoles.includes(auth.session.role)
    ) {
      return NextResponse.json({ success: false, message: "Unauthorized HOD access." }, { status: 403 });
    }

    const staff = await prisma.staff.findUnique({
      where: { id: auth.session.staffId },
      select: {
        headedDepartment: { select: { id: true, code: true } },
        primaryDepartment: { select: { id: true, code: true } },
      },
    });
    const department = staff?.headedDepartment || staff?.primaryDepartment;
    if (auth.session.role === "HOD" && !department) {
      return NextResponse.json(
        { success: false, message: "No department is assigned to this HOD." },
        { status: 403 }
      );
    }

    const timetables = await prisma.timetable.findMany({
      where: {
        archivedAt: null,
        ...(department ? { departmentId: department.id } : {}),
      },
      include: {
        department: { select: { code: true } },
        periods: { orderBy: [{ day: "asc" }, { slot: "asc" }] },
      },
      orderBy: [{ academicYear: "desc" }, { semester: "asc" }],
    });

    return NextResponse.json({
      success: true,
      departmentCode: department?.code ?? null,
      timetable: timetables.flatMap((timetable) =>
        timetable.periods.map((period) => ({
          id: `${timetable.id}-${period.id}`,
          dayOfWeek: period.day,
          timeSlot: period.time,
          subjectCode: period.code,
          subjectName: period.subject,
          facultyName: period.faculty,
          roomNumber: period.room,
          semester: timetable.semester,
          academicYear: timetable.academicYear,
          admissionBatch: timetable.admissionBatch,
          branch: timetable.department.code,
          isPublished: timetable.isPublished,
        }))
      ),
    });
  } catch (error) {
    console.error("HOD timetable GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load departmental timetables." },
      { status: 500 }
    );
  }
}
