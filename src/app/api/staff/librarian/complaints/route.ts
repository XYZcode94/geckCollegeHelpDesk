import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || (auth.session.role !== "LIBRARIAN" && auth.session.role !== "ADMIN")) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const tickets = await prisma.grievanceTicket.findMany({
      where: {
        OR: [
          { category: "LIBRARY" },
          { subcategory: { contains: "Book", mode: "insensitive" } },
          { description: { contains: "Library", mode: "insensitive" } },
          { description: { contains: "Book", mode: "insensitive" } },
          { assignedTo: auth.session.staffId },
        ],
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: tickets });
  } catch (error) {
    console.error("Library Complaints Fetch Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || (auth.session.role !== "LIBRARIAN" && auth.session.role !== "ADMIN")) {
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
      message: "Library ticket updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Library Complaints PATCH Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}