import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { GrievanceStatus } from "@prisma/client";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["REGISTRAR", "DEAN", "CLERK", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const [tickets, staffList] = await Promise.all([
      prisma.grievanceTicket.findMany({
        where: {
          category: { in: ["ADMINISTRATIVE", "ACADEMIC", "FACILITY", "OTHER"] },
        },
        include: {
          assignedStaff: { select: { id: true, fullName: true, designation: true } },
          history: {
            orderBy: { createdAt: "desc" },
            take: 5,
          },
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
    const allowedRoles = ["REGISTRAR", "DEAN", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { ticketId, status, adminRemarks, assignedTo } = body;

    if (!ticketId) {
      return NextResponse.json({ success: false, message: "Ticket ID is required." }, { status: 400 });
    }

    let targetStatus: GrievanceStatus | undefined;
    if (status) {
      targetStatus = String(status).toUpperCase() as GrievanceStatus;
      if (!Object.values(GrievanceStatus).includes(targetStatus)) {
        return NextResponse.json(
          { success: false, message: `Invalid status value: ${status}` },
          { status: 400 }
        );
      }
    }

    const staffId = auth.session.staffId || auth.session.id;

    const updated = await prisma.$transaction(async (tx) => {
      const ticket = await tx.grievanceTicket.findUnique({
        where: { id: ticketId },
        select: { id: true, status: true, assignedTo: true },
      });

      if (!ticket) {
        throw new Error("Ticket not found.");
      }

      const updateData: any = {};
      if (targetStatus) updateData.status = targetStatus;
      if (adminRemarks !== undefined) updateData.adminRemarks = adminRemarks;
      if (assignedTo !== undefined) updateData.assignedTo = assignedTo || null;

      const savedTicket = await tx.grievanceTicket.update({
        where: { id: ticketId },
        data: updateData,
      });

      await tx.grievanceHistory.create({
        data: {
          ticketId: ticket.id,
          actorId: staffId,
          actorRole: auth.session.role,
          actorName: auth.session.fullName || "Registrar Office",
          fromStatus: ticket.status,
          toStatus: targetStatus || ticket.status,
          remarks:
            adminRemarks ||
            (assignedTo ? `Reassigned staff to ${assignedTo}` : "Updated by Registrar Office."),
        },
      });

      return savedTicket;
    });

    return NextResponse.json({
      success: true,
      message: "Ticket updated and logged successfully.",
      data: updated,
    });
  } catch (error: any) {
    console.error("Registrar Complaints PATCH Error:", error);
    const isNotFound = error.message === "Ticket not found.";
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error." },
      { status: isNotFound ? 404 : 500 }
    );
  }
}