import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { GrievanceStatus } from "@prisma/client";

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
      select: { hostelScope: true, role: true },
    });

    const scope = staff?.hostelScope?.trim();
    const categories =
      staff?.role === "MESS_INCHARGE"
        ? ["MESS"]
        : staff?.role === "WARDEN" || staff?.role === "HOSTEL_INCHARGE"
        ? ["HOSTEL", "MESS"]
        : ["HOSTEL", "MESS", "FACILITY"];

    const isSystemAdmin = auth.session.role === "ADMIN" || auth.session.role === "SUPER_ADMIN";

    const tickets = await prisma.grievanceTicket.findMany({
      where: {
        OR: [
          { assignedTo: staffId },
          {
            category: { in: categories },
            ...(scope && !isSystemAdmin
              ? { context: { contains: scope, mode: "insensitive" } }
              : {}),
          },
        ],
      },
      include: {
        assignedStaff: {
          select: {
            id: true,
            fullName: true,
            designation: true,
            email: true,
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
    console.error("Hostel Complaints Fetch Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["WARDEN", "HOSTEL_INCHARGE", "MESS_INCHARGE", "ADMIN", "SUPER_ADMIN"];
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

    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
      select: { hostelScope: true, fullName: true, designation: true },
    });

    const wardenScope = staff?.hostelScope?.trim();
    const isSystemAdmin = auth.session.role === "ADMIN" || auth.session.role === "SUPER_ADMIN";

    // Atomic transaction: verify scope, apply update, log audit trail
    const updatedTicket = await prisma.$transaction(async (tx) => {
      const ticket = await tx.grievanceTicket.findUnique({
        where: { id: ticketId },
        select: {
          id: true,
          status: true,
          assignedTo: true,
          category: true,
          context: true,
          description: true,
        },
      });

      if (!ticket) {
        throw new Error("Ticket not found.");
      }

      // Enforce residential scope restrictions for non-admin staff
      if (!isSystemAdmin) {
        const isDirectlyAssigned = ticket.assignedTo === staffId;
        const matchesHostelScope =
          wardenScope &&
          ticket.context &&
          ticket.context.toLowerCase().includes(wardenScope.toLowerCase());

        // MESS_INCHARGE can act on MESS category tickets within scope
        const isMessAuthorized =
          auth.session.role === "MESS_INCHARGE" &&
          ticket.category.toUpperCase() === "MESS" &&
          (!wardenScope || matchesHostelScope);

        if (!isDirectlyAssigned && !matchesHostelScope && !isMessAuthorized) {
          throw new Error("Forbidden: Ticket is outside your residential/mess jurisdiction.");
        }
      }

      const updatePayload: any = {
        status: targetStatus,
        assignedTo: staffId,
      };

      if (adminRemarks !== undefined) {
        updatePayload.adminRemarks = adminRemarks;
      }

      const savedTicket = await tx.grievanceTicket.update({
        where: { id: ticketId },
        data: updatePayload,
      });

      await tx.grievanceHistory.create({
        data: {
          ticketId: ticket.id,
          actorId: staffId,
          actorRole: auth.session.role,
          actorName: auth.session.fullName || staff?.fullName || "Hostel Administration",
          fromStatus: ticket.status,
          toStatus: targetStatus,
          remarks: adminRemarks || `Status updated by ${staff?.designation || auth.session.role}.`,
        },
      });

      return savedTicket;
    });

    return NextResponse.json({
      success: true,
      message: "Hostel grievance updated and audit log recorded.",
      data: updatedTicket,
    });
  } catch (error: any) {
    console.error("Hostel Complaints PATCH Error:", error);
    const isForbidden = error.message?.includes("Forbidden");
    const isNotFound = error.message === "Ticket not found.";
    const statusCode = isForbidden ? 403 : isNotFound ? 404 : 500;

    return NextResponse.json(
      { success: false, message: error.message || "Internal server error." },
      { status: statusCode }
    );
  }
}