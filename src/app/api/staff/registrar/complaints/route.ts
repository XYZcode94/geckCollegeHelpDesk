import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["REGISTRAR", "DEAN", "CLERK", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const [tickets, staffList] = await Promise.all([
      prisma.grievanceTicket.findMany({
        where: {
          category: { in: ["ADMINISTRATIVE", "ACADEMIC", "FACILITY", "OTHER"] },
        },
        include: {
          assignedStaff: { select: { fullName: true, designation: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.staff.findMany({
        where: { status: "ACTIVE" },
        select: { id: true, fullName: true, designation: true, role: true },
        orderBy: { fullName: "asc" },
      }),
    ]);

    return NextResponse.json({ success: true, data: { tickets, staffList } });
  } catch (error) {
    console.error("Registrar Complaints Fetch Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["REGISTRAR", "DEAN", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { ticketId, status, adminRemarks, assignedTo } = body;

    if (!ticketId) {
      return NextResponse.json({ success: false, message: "Ticket ID is required." }, { status: 400 });
    }

    const data: any = {};
    if (status) data.status = status;
    if (adminRemarks !== undefined) data.adminRemarks = adminRemarks;
    if (assignedTo !== undefined) data.assignedTo = assignedTo || null;

    const updated = await prisma.grievanceTicket.update({
      where: { id: ticketId },
      data,
    });

    return NextResponse.json({
      success: true,
      message: "Ticket updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Registrar Complaints PATCH Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}