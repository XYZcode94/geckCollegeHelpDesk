import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { GrievanceStatus } from "@prisma/client";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["HOD", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staffId = auth.session.staffId || auth.session.id;

    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
      include: { headedDepartment: true, primaryDepartment: true },
    });

    const departmentName =
      staff?.headedDepartment?.name ||
      staff?.primaryDepartment?.name ||
      staff?.department;

    const whereCondition: any = {
      OR: [
        { assignedTo: staffId },
      ],
    };

    if (departmentName) {
      whereCondition.OR.push(
        {
          category: "ACADEMIC",
          context: { contains: departmentName, mode: "insensitive" },
        },
        {
          description: { contains: departmentName, mode: "insensitive" },
        }
      );
    }

    const tickets = await prisma.grievanceTicket.findMany({
      where: whereCondition,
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
    console.error("HOD Complaints Fetch Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["HOD", "ADMIN", "SUPER_ADMIN"];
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

    // Resolve HOD department scope
    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
      include: { headedDepartment: true, primaryDepartment: true },
    });

    const departmentName =
      staff?.headedDepartment?.name ||
      staff?.primaryDepartment?.name ||
      staff?.department;

    // Atomic transaction: verify ownership/scope, update ticket, write audit trail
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

      // If not SUPER_ADMIN/ADMIN, enforce HOD scope check
      if (auth.session.role === "HOD") {
        const isDirectlyAssigned = ticket.assignedTo === staffId;
        const matchesDepartmentContext =
          departmentName &&
          ((ticket.context && ticket.context.toLowerCase().includes(departmentName.toLowerCase())) ||
           ticket.description.toLowerCase().includes(departmentName.toLowerCase()));

        if (!isDirectlyAssigned && !matchesDepartmentContext) {
          throw new Error("Forbidden: Ticket is outside your departmental jurisdiction.");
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
          actorName: auth.session.fullName || staff?.fullName || "Head of Department",
          fromStatus: ticket.status,
          toStatus: targetStatus,
          remarks: adminRemarks || "Status updated by HOD.",
        },
      });

      return savedTicket;
    });

    return NextResponse.json({
      success: true,
      message: "Ticket updated and audit log recorded.",
      data: updatedTicket,
    });
  } catch (error: any) {
    console.error("HOD Complaints PATCH Error:", error);
    const isForbidden = error.message?.includes("Forbidden");
    const isNotFound = error.message === "Ticket not found.";
    const statusCode = isForbidden ? 403 : isNotFound ? 404 : 500;

    return NextResponse.json(
      { success: false, message: error.message || "Internal server error." },
      { status: statusCode }
    );
  }
}