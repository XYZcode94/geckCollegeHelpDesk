import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { canManageFaculty } from "@/lib/faculty-authorization";

export async function GET() {
  try {
    if (!(await canManageFaculty())) {
      return NextResponse.json({ success: false, message: "Administrative authorization required." }, { status: 403 });
    }

    const [faculty, departments] = await Promise.all([
      prisma.staff.findMany({
        select: {
          id: true,
          fullName: true,
          email: true,
          employeeId: true,
          designation: true,
          department: true,
          role: true,
          status: true,
          phone: true,
          primaryDepartmentId: true,
          primaryDepartment: {
            select: {
              id: true,
              name: true,
              code: true,
              slug: true,
            },
          },
        },
        orderBy: { fullName: "asc" },
      }),
      prisma.department.findMany({
        select: { id: true, name: true, code: true, slug: true },
        orderBy: { name: "asc" },
      }),
    ]);

    return NextResponse.json({ success: true, faculty, departments });
  } catch (error: unknown) {
    console.error("Failed to fetch faculty list:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch faculty list." },
      { status: 500 }
    );
  }
}