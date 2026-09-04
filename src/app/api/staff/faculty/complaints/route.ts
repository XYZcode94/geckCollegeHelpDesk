import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || (auth.session.role !== "FACULTY" && auth.session.role !== "ADMIN")) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const tickets = await prisma.grievanceTicket.findMany({
      where: {
        assignedTo: auth.session.staffId,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: tickets });
  } catch (error) {
    console.error("Faculty Complaints Fetch Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || (auth.session.role !== "FACULTY" && auth.session.role !== "ADMIN")) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { ticketId, status, adminRemarks } = body;

    if (!ticketId || !status) {
      return NextResponse.json({ success: false, message: "Ticket ID and status are required." }, { status: 400 });
    }

    // Verify ticket ownership
    const existing = await prisma.grievanceTicket.findFirst({
      where: { id: ticketId, assignedTo: auth.session.staffId },
    });

    if (!existing && auth.session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "You can only update tickets assigned directly to you." },
        { status: 403 }
      );
    }

    const updated = await prisma.grievanceTicket.update({
      where: { id: ticketId },
      data: {
        status,
        adminRemarks: adminRemarks !== undefined ? adminRemarks : undefined,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Ticket updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Faculty Complaints PATCH Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}