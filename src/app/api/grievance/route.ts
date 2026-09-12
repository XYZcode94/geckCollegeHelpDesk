import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { GrievanceStatus } from "@prisma/client";

export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["DEAN", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status")?.toUpperCase() || "ALL";

    const where: any = {
      category: { in: ["ACADEMIC", "FACULTY", "ADMINISTRATIVE"] },
    };

    if (statusParam !== "ALL") {
      if (Object.values(GrievanceStatus).includes(statusParam as GrievanceStatus)) {
        where.status = statusParam as GrievanceStatus;
      } else {
        return NextResponse.json(
          { success: false, message: `Invalid status filter: ${statusParam}` },
          { status: 400 }
        );
      }
    }

    const tickets = await prisma.grievanceTicket.findMany({
      where,
      include: {
        assignedStaff: {
          select: {
            id: true,
            fullName: true,
            designation: true,
            role: true,
          },
        },
        history: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
      orderBy: [{ createdAt: "desc" }],
    });

    return NextResponse.json({ success: true, data: tickets });
  } catch (error) {
    console.error("Dean Escalations GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["DEAN", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { ticketId, status, adminRemarks, reassignStaffId } = body;

    if (!ticketId || !status) {
      return NextResponse.json(
        { success: false, message: "Ticket ID and status are required." },
        { status: 400 }
      );
    }

    const targetStatus = String(status).toUpperCase() as GrievanceStatus;
    if (!Object.values(GrievanceStatus).includes(targetStatus)) {
      return NextResponse.json(
        { success: false, message: `Invalid status: ${status}` },
        { status: 400 }
      );
    }

    // Execute status update and append audit history atomically
    const updatedTicket = await prisma.$transaction(async (tx) => {
      const current = await tx.grievanceTicket.findUnique({
        where: { id: ticketId },
        select: { id: true, status: true, assignedTo: true },
      });

      if (!current) {
        throw new Error("Ticket not found.");
      }

      const updatePayload: any = {
        status: targetStatus,
      };

      if (adminRemarks !== undefined) {
        updatePayload.adminRemarks = adminRemarks;
      }

      if (reassignStaffId !== undefined) {
        updatePayload.assignedTo = reassignStaffId || null;
      }

      const ticket = await tx.grievanceTicket.update({
        where: { id: ticketId },
        data: updatePayload,
      });

      await tx.grievanceHistory.create({
        data: {
          ticketId: current.id,
          actorId: auth.session.id,
          actorRole: auth.session.role,
          actorName: auth.session.fullName || "Dean / Admin Office",
          fromStatus: current.status,
          toStatus: targetStatus,
          remarks: adminRemarks || (reassignStaffId ? `Reassigned staff to ${reassignStaffId}` : "Dean directive executed."),
        },
      });

      return ticket;
    });

    return NextResponse.json({
      success: true,
      message: "Dean directive executed successfully.",
      data: updatedTicket,
    });
  } catch (error: any) {
    console.error("Dean Escalations PATCH Error:", error);
    const statusCode = error.message === "Ticket not found." ? 404 : 500;
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error." },
      { status: statusCode }
    );
  }
}