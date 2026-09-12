import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("staff_session")?.value;
    const session = await verifyStaffSession(token);

    if (!session || (session.role !== "HOD" && session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
      return NextResponse.json({ success: false, message: "Unauthorized HOD access." }, { status: 403 });
    }

    const staff = await prisma.staff.findUnique({
      where: { id: session.staffId },
      include: { headedDepartment: true, primaryDepartment: true },
    });

    const deptName = staff?.headedDepartment?.name || staff?.primaryDepartment?.name || "Computer Science & Engineering";

    const students = await prisma.student.findMany({
      where: { department: { contains: deptName, mode: "insensitive" } },
      select: {
        id: true,
        rollNo: true,
        regNo: true,
        fullName: true,
        email: true,
        currentSemester: true,
        branch: true,
        status: true,
      },
      orderBy: { rollNo: "asc" },
    });

    return NextResponse.json({
      success: true,
      departmentName: deptName,
      students,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}