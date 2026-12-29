import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { GrievanceStatus } from "@prisma/client";
import { getAuthorizedStaff } from "@/lib/authorization";
import prisma from "@/lib/prisma";

const PRIVILEGED_ROLES = new Set([
  "ADMIN",
  "SUPER_ADMIN",
  "DEAN",
  "REGISTRAR",
  "WEBMASTER",
]);
const VALID_STATUSES = new Set<string>(Object.values(GrievanceStatus));

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const status = typeof body?.status === "string" ? body.status.toUpperCase() : "";
    const adminRemarks =
      typeof body?.adminRemarks === "string" ? body.adminRemarks.trim().slice(0, 2000) : undefined;

    if (!VALID_STATUSES.has(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid grievance status." },
        { status: 400 }
      );
    }

    const existing = await prisma.grievanceTicket.findUnique({
      where: { id },
      select: { id: true, status: true, assignedTo: true },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: "Ticket not found." }, { status: 404 });
    }

    if (
      existing.assignedTo !== auth.session.staffId &&
      !PRIVILEGED_ROLES.has(auth.session.role)
    ) {
      return NextResponse.json(
        { success: false, message: "Forbidden: You are not assigned to this ticket." },
        { status: 403 }
      );
    }

    const nextStatus = status as GrievanceStatus;
    const updated = await prisma.$transaction(async (tx) => {
      const ticket = await tx.grievanceTicket.update({
        where: { id },
        data: {
          status: nextStatus,
          ...(adminRemarks !== undefined ? { adminRemarks: adminRemarks || null } : {}),
        },
      });
      await tx.grievanceHistory.create({
        data: {
          ticketId: id,
          actorId: auth.session.staffId,
          actorName: auth.session.fullName,
          actorRole: auth.session.role,
          fromStatus: existing.status,
          toStatus: nextStatus,
          remarks: adminRemarks || `Status updated to ${nextStatus}`,
        },
      });
      return ticket;
    });

    revalidatePath("/staff/estate/workorders");
    revalidatePath("/staff/registrar/complaints");

    return NextResponse.json({ success: true, ticket: updated });
  } catch (error) {
    console.error("Grievance Status Update Error:", error);
    return NextResponse.json({ success: false, message: "Failed to update ticket status." }, { status: 500 });
  }
}