import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["WARDEN", "HOSTEL_INCHARGE", "MESS_INCHARGE", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staffId = auth.session.staffId || auth.session.id;

    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
      select: {
        id: true,
        fullName: true,
        employeeId: true,
        designation: true,
        role: true,
        hostelScope: true,
      },
    });

    if (!staff) {
      return NextResponse.json({ success: false, message: "Staff record not found." }, { status: 404 });
    }

    const isSystemAdmin = auth.session.role === "ADMIN" || auth.session.role === "SUPER_ADMIN";
    const scopeFilter = staff.hostelScope ? staff.hostelScope.trim() : null;

    // 1. Fetch Hostels within scope
    const hostelWhere: any = {};
    if (scopeFilter && !isSystemAdmin) {
      hostelWhere.OR = [
        { name: { contains: scopeFilter, mode: "insensitive" } },
        { code: { contains: scopeFilter, mode: "insensitive" } },
      ];
    }

    const hostels = await prisma.hostel.findMany({
      where: hostelWhere,
      orderBy: { name: "asc" },
    });

    // 2. Fetch Resident Students Count
    const studentWhere: any = {
      residenceType: "HOSTELLER",
      status: "ACTIVE",
    };
    if (scopeFilter && !isSystemAdmin) {
      studentWhere.hostelName = { contains: scopeFilter, mode: "insensitive" };
    }

    const residentCount = await prisma.student.count({ where: studentWhere });

    // 3. Fetch Ticket Counts
    const ticketCategories =
      staff.role === "MESS_INCHARGE"
        ? ["MESS"]
        : staff.role === "WARDEN" || staff.role === "HOSTEL_INCHARGE"
        ? ["HOSTEL", "MESS"]
        : ["HOSTEL", "MESS", "FACILITY"];

    const ticketWhere: any = {
      OR: [
        { assignedTo: staffId },
        {
          category: { in: ticketCategories },
          ...(scopeFilter && !isSystemAdmin
            ? { context: { contains: scopeFilter, mode: "insensitive" } }
            : {}),
        },
      ],
    };

    const [pendingTicketsCount, resolvedTicketsCount, recentTickets] = await Promise.all([
      prisma.grievanceTicket.count({
        where: {
          ...ticketWhere,
          status: { in: ["PENDING", "IN_PROGRESS"] },
        },
      }),
      prisma.grievanceTicket.count({
        where: {
          ...ticketWhere,
          status: "RESOLVED",
        },
      }),
      prisma.grievanceTicket.findMany({
        where: ticketWhere,
        include: {
          assignedStaff: {
            select: {
              id: true,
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
        take: 6,
      }),
    ]);

    const totalCapacity = hostels.reduce((acc, h) => acc + h.capacity, 0);

    return NextResponse.json({
      success: true,
      data: {
        staff,
        metrics: {
          monitoredHostelsCount: hostels.length,
          totalCapacity,
          totalResidents: residentCount,
          pendingTicketsCount,
          resolvedTicketsCount,
        },
        hostels,
        recentTickets,
      },
    });
  } catch (error) {
    console.error("Hostel Overview API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}