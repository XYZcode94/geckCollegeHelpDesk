import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["WARDEN", "HOSTEL_INCHARGE", "MESS_INCHARGE", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staff = await prisma.staff.findUnique({
      where: { id: auth.session.staffId },
      select: { hostelScope: true, role: true },
    });

    const scope = staff?.hostelScope?.trim();
    const categories =
      staff?.role === "MESS_INCHARGE"
        ? ["MESS"]
        : staff?.role === "WARDEN" || staff?.role === "HOSTEL_INCHARGE"
        ? ["HOSTEL", "MESS"]
        : ["HOSTEL", "MESS", "FACILITY"];

    const tickets = await prisma.grievanceTicket.findMany({
      where: {
        OR: [
          { assignedTo: auth.session.staffId },
          {
            category: { in: categories },
            ...(scope && staff?.role !== "ADMIN"
              ? { context: { contains: scope, mode: "insensitive" } }
              : {}),
          },
        ],
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: tickets });
  } catch (error) {
    console.error("Hostel Complaints Fetch Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["WARDEN", "HOSTEL_INCHARGE", "MESS_INCHARGE", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { ticketId, status, adminRemarks } = body;

    if (!ticketId || !status) {
      return NextResponse.json(
        { success: false, message: "Ticket ID and status are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.grievanceTicket.update({
      where: { id: ticketId },
      data: {
        status,
        adminRemarks: adminRemarks !== undefined ? adminRemarks : undefined,
        assignedTo: auth.session.staffId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Hostel grievance updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Hostel Complaints PATCH Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}