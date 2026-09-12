import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { GrievanceStatus } from "@prisma/client";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["LIBRARIAN", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staffId = auth.session.staffId || auth.session.id;

    const tickets = await prisma.grievanceTicket.findMany({
      where: {
        OR: [
          { category: "LIBRARY" },
          { subcategory: { contains: "Book", mode: "insensitive" } },
          { description: { contains: "Library", mode: "insensitive" } },
          { description: { contains: "Book", mode: "insensitive" } },
          { assignedTo: staffId },
        ],
      },
      include: {
        history: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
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
    const allowedRoles = ["LIBRARIAN", "ADMIN", "SUPER_ADMIN"];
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

    const targetStatus = String(status).toUpperCase() as GrievanceStatus;
    if (!Object.values(GrievanceStatus).includes(targetStatus)) {
      return NextResponse.json(
        { success: false, message: `Invalid status value: ${status}` },
        { status: 400 }
      );
    }

    const staffId = auth.session.staffId || auth.session.id;
    const isSystemAdmin = auth.session.role === "ADMIN" || auth.session.role === "SUPER_ADMIN";

    const updated = await prisma.$transaction(async (tx) => {
      const ticket = await tx.grievanceTicket.findUnique({
        where: { id: ticketId },
        select: {
          id: true,
          status: true,
          assignedTo: true,
          category: true,
          subcategory: true,
          description: true,
        },
      });

      if (!ticket) {
        throw new Error("Ticket not found.");
      }

      if (!isSystemAdmin && ticket.assignedTo !== staffId) {
        const isLibraryRelevant =
          ticket.category === "LIBRARY" ||
          /book|library/i.test(ticket.subcategory || "") ||
          /book|library/i.test(ticket.description || "");

        if (!isLibraryRelevant) {
          throw new Error("Forbidden: Ticket is outside library jurisdiction.");
        }
      }

      const updateData: any = {
        status: targetStatus,
        assignedTo: staffId,
      };

      if (adminRemarks !== undefined) {
        updateData.adminRemarks = adminRemarks;
      }

      const savedTicket = await tx.grievanceTicket.update({
        where: { id: ticketId },
        data: updateData,
      });

      await tx.grievanceHistory.create({
        data: {
          ticketId: ticket.id,
          actorId: staffId,
          actorRole: auth.session.role,
          actorName: auth.session.fullName || "Central Librarian",
          fromStatus: ticket.status,
          toStatus: targetStatus,
          remarks: adminRemarks || `Status updated to ${targetStatus} by Librarian.`,
        },
      });

      return savedTicket;
    });

    return NextResponse.json({
      success: true,
      message: "Library ticket updated and logged.",
      data: updated,
    });
  } catch (error: any) {
    console.error("Library Complaints PATCH Error:", error);
    const isForbidden = error.message?.includes("Forbidden");
    const isNotFound = error.message === "Ticket not found.";
    const statusCode = isForbidden ? 403 : isNotFound ? 404 : 500;

    return NextResponse.json(
      { success: false, message: error.message || "Internal server error." },
      { status: statusCode }
    );
  }
}