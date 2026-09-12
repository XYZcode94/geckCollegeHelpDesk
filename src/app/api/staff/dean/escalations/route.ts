import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { GrievanceStatus } from "@prisma/client";

const ALLOWED_ROLES = ["DEAN", "ADMIN", "SUPER_ADMIN"];

export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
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

    return NextResponse.json({
      success: true,
      data: tickets.map((t) => ({
        ...t,
        createdAt: t.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Dean Escalations GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ success: false, message: "Invalid JSON payload." }, { status: 400 });
    }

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

    const staffId = auth.session.staffId || auth.session.id;

    // Optional staff reassignment validation
    let reassignedStaffName: string | null = null;
    if (reassignStaffId) {
      const targetStaff = await prisma.staff.findUnique({
        where: { id: reassignStaffId },
        select: { id: true, fullName: true, designation: true },
      });

      if (!targetStaff) {
        return NextResponse.json(
          { success: false, message: "Target staff member for reassignment does not exist." },
          { status: 404 }
        );
      }
      reassignedStaffName = `${targetStaff.fullName} (${targetStaff.designation})`;
    }

    // Execute status update and append audit history atomically
    const updatedTicket = await prisma.$transaction(async (tx) => {
      const current = await tx.grievanceTicket.findUnique({
        where: { id: ticketId },
        select: { id: true, status: true, assignedTo: true, ticketNumber: true },
      });

      if (!current) {
        throw new Error("Ticket not found.");
      }

      const updatePayload: any = {
        status: targetStatus,
      };

      if (adminRemarks !== undefined) {
        updatePayload.adminRemarks = typeof adminRemarks === "string" ? adminRemarks.trim() : null;
      }

      if (reassignStaffId !== undefined) {
        updatePayload.assignedTo = reassignStaffId || null;
      }

      const ticket = await tx.grievanceTicket.update({
        where: { id: ticketId },
        data: updatePayload,
      });

      const auditRemarks =
        adminRemarks?.trim() ||
        (reassignedStaffName
          ? `Reassigned to ${reassignedStaffName}. Status: ${targetStatus}.`
          : `Dean directive executed. Status: ${targetStatus}.`);

      await tx.grievanceHistory.create({
        data: {
          ticketId: current.id,
          actorId: staffId,
          actorRole: auth.session.role,
          actorName: auth.session.fullName || "Office of the Dean",
          fromStatus: current.status,
          toStatus: targetStatus,
          remarks: auditRemarks,
        },
      });

      return ticket;
    });

    revalidatePath("/staff/dean/dashboard");
    revalidatePath("/staff/dean/complaints");
    revalidatePath("/staff/dean/escalations");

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