import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { GrievanceStatus } from "@prisma/client";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["FACULTY", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staffId = auth.session.staffId || auth.session.id;

    const tickets = await prisma.grievanceTicket.findMany({
      where: {
        assignedTo: staffId,
      },
      include: {
        student: {
          select: {
            fullName: true,
            rollNo: true,
            email: true,
            department: true,
          },
        },
        history: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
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
    const allowedRoles = ["FACULTY", "ADMIN", "SUPER_ADMIN"];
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

    const updatedTicket = await prisma.$transaction(async (tx) => {
      const existing = await tx.grievanceTicket.findUnique({
        where: { id: ticketId },
        select: {
          id: true,
          status: true,
          assignedTo: true,
        },
      });

      if (!existing) {
        throw new Error("Ticket not found.");
      }

      if (!isSystemAdmin && existing.assignedTo !== staffId) {
        throw new Error("Forbidden: You can only update tickets assigned directly to you.");
      }

      const updateData: any = {
        status: targetStatus,
      };

      if (adminRemarks !== undefined) {
        updateData.adminRemarks = adminRemarks;
      }

      const ticket = await tx.grievanceTicket.update({
        where: { id: ticketId },
        data: updateData,
      });

      await tx.grievanceHistory.create({
        data: {
          ticketId: existing.id,
          actorId: staffId,
          actorRole: auth.session.role,
          actorName: auth.session.fullName || "Faculty Member",
          fromStatus: existing.status,
          toStatus: targetStatus,
          remarks: adminRemarks || "Status updated by assigned faculty.",
        },
      });

      return ticket;
    });

    return NextResponse.json({
      success: true,
      message: "Ticket updated successfully.",
      data: updatedTicket,
    });
  } catch (error: any) {
    console.error("Faculty Complaints PATCH Error:", error);
    const isForbidden = error.message?.includes("Forbidden");
    const isNotFound = error.message === "Ticket not found.";
    const statusCode = isForbidden ? 403 : isNotFound ? 404 : 500;

    return NextResponse.json(
      { success: false, message: error.message || "Internal server error." },
      { status: statusCode }
    );
  }
}