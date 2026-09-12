import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["WARDEN", "HOSTEL_INCHARGE", "MESS_INCHARGE", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query")?.trim();
    const requestedHostel = searchParams.get("hostelName")?.trim();

    const staffId = auth.session.staffId || auth.session.id;
    const isSystemAdmin = auth.session.role === "ADMIN" || auth.session.role === "SUPER_ADMIN";

    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
      select: { hostelScope: true, role: true },
    });

    const staffScope = staff?.hostelScope?.trim();

    // Enforce scope boundary on non-admin staff
    if (!isSystemAdmin) {
      if (!staffScope) {
        return NextResponse.json(
          { success: false, message: "Forbidden: No hostel scope assigned to this staff account." },
          { status: 403 }
        );
      }

      // If a specific hostel was requested, verify it matches the warden's assigned scope
      if (requestedHostel && requestedHostel !== "ALL") {
        const isAuthorizedHostel = requestedHostel.toLowerCase().includes(staffScope.toLowerCase());
        if (!isAuthorizedHostel) {
          return NextResponse.json(
            { success: false, message: "Forbidden: You are not authorized to view residents outside your assigned hostel scope." },
            { status: 403 }
          );
        }
      }
    }

    const where: any = {
      residenceType: "HOSTELLER",
      status: "ACTIVE",
    };

    // Apply strict hostel scoping
    if (!isSystemAdmin) {
      where.hostelName = { contains: staffScope, mode: "insensitive" };
    } else if (requestedHostel && requestedHostel !== "ALL") {
      where.hostelName = { equals: requestedHostel, mode: "insensitive" };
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