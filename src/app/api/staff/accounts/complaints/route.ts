import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["ACCOUNTANT", "ACCOUNTANT_CLERK", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const tickets = await prisma.grievanceTicket.findMany({
      where: {
        OR: [
          { assignedTo: auth.session.staffId },
          { category: "ADMINISTRATIVE", subcategory: { contains: "Fee", mode: "insensitive" } },
          { description: { contains: "Fee", mode: "insensitive" } },
          { description: { contains: "Dues", mode: "insensitive" } },
          { description: { contains: "Scholarship", mode: "insensitive" } },
          { description: { contains: "Payment", mode: "insensitive" } },
        ],
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: tickets });
  } catch (error) {
    console.error("Accounts Complaints GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["ACCOUNTANT", "ACCOUNTANT_CLERK", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { ticketId, status, adminRemarks } = body;

    if (!ticketId || !status) {
      return NextResponse.json({ success: false, message: "Ticket ID and status required." }, { status: 400 });
    }

    const updated = await prisma.grievanceTicket.update({
      where: { id: ticketId },
      data: {
        status,
        adminRemarks: adminRemarks !== undefined ? adminRemarks : undefined,
        assignedTo: auth.session.staffId,
      },
    });

    return NextResponse.json({ success: true, message: "Grievance updated.", data: updated });
  } catch (error) {
    console.error("Accounts Complaints PATCH Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}