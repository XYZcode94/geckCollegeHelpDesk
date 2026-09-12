import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { GrievanceStatus, Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["LAB_ASSISTANT", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staffId = auth.session.staffId || auth.session.id;

    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
      include: { primaryDepartment: true },
    });

    const deptName = staff?.primaryDepartment?.name || staff?.department || "";

    const tickets = await prisma.grievanceTicket.findMany({
      where: {
        OR: [
          { assignedTo: staffId },
          {
            category: "FACILITY",
            OR: [
              { subcategory: { contains: "Lab", mode: "insensitive" as Prisma.QueryMode } },
              { description: { contains: "Lab", mode: "insensitive" as Prisma.QueryMode } },
              { description: { contains: "Equipment", mode: "insensitive" as Prisma.QueryMode } },
              ...(deptName
                ? [{ context: { contains: deptName, mode: "insensitive" as Prisma.QueryMode } }]
                : []),
            ],
          },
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
    console.error("Lab Complaints Fetch Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["LAB_ASSISTANT", "ADMIN", "SUPER_ADMIN"];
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
        const isLabRelevant =
          ticket.category === "FACILITY" ||
          /lab|equipment/i.test(ticket.subcategory || "") ||
          /lab|equipment/i.test(ticket.description || "");

        if (!isLabRelevant) {
          throw new Error("Forbidden: Ticket is outside laboratory jurisdiction.");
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
          actorName: auth.session.fullName || "Laboratory In-charge",
          fromStatus: ticket.status,
          toStatus: targetStatus,
          remarks: adminRemarks || `Status updated to ${targetStatus} by Lab Staff.`,
        },
      });

      return savedTicket;
    });

    return NextResponse.json({
      success: true,
      message: "Lab ticket updated and logged.",
      data: updated,
    });
  } catch (error: any) {
    console.error("Lab Complaints PATCH Error:", error);
    const isForbidden = error.message?.includes("Forbidden");
    const isNotFound = error.message === "Ticket not found.";
    const statusCode = isForbidden ? 403 : isNotFound ? 404 : 500;

    return NextResponse.json(
      { success: false, message: error.message || "Internal server error." },
      { status: statusCode }
    );
  }
}