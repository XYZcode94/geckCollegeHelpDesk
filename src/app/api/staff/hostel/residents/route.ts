import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["WARDEN", "HOSTEL_INCHARGE", "MESS_INCHARGE", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query")?.trim();
    const hostelName = searchParams.get("hostelName")?.trim();

    const staff = await prisma.staff.findUnique({
      where: { id: auth.session.staffId },
      select: { hostelScope: true, role: true },
    });

    const where: any = {
      residenceType: "HOSTELLER",
      status: "ACTIVE",
    };

    if (hostelName && hostelName !== "ALL") {
      where.hostelName = { equals: hostelName, mode: "insensitive" };
    } else if (staff?.hostelScope && staff.role !== "ADMIN") {
      where.hostelName = { contains: staff.hostelScope.trim(), mode: "insensitive" };
    }

    if (query) {
      where.OR = [
        { fullName: { contains: query, mode: "insensitive" } },
        { rollNo: { contains: query, mode: "insensitive" } },
        { roomNumber: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
      ];
    }

    const residents = await prisma.student.findMany({
      where,
      select: {
        id: true,
        rollNo: true,
        fullName: true,
        email: true,
        phone: true,
        gender: true,
        department: true,
        currentSemester: true,
        hostelName: true,
        roomNumber: true,
        guardianName: true,
        guardianPhone: true,
        emergencyContact: true,
      },
      orderBy: [{ hostelName: "asc" }, { roomNumber: "asc" }, { rollNo: "asc" }],
    });

    return NextResponse.json({ success: true, data: residents });
  } catch (error) {
    console.error("Hostel Residents GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}