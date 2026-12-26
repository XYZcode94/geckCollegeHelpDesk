import { NextResponse } from "next/server";
import { GrievanceStatus, Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { getUnifiedAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const ADMIN_ROLES = new Set(["WEBMASTER", "ADMIN", "SUPER_ADMIN", "REGISTRAR", "DEAN"]);

async function resolveComplaintsActor(request: Request) {
  const auth = await getAuthorizedStaff();
  if (auth) {
    const role = auth.session.role.toUpperCase();
    return {
      id: auth.session.staffId,
      name: auth.session.fullName,
      role,
      canSeeAll: ADMIN_ROLES.has(role),
    };
  }
  const admin = await getUnifiedAdminSession(request);
  if (admin && ADMIN_ROLES.has(admin.role.toUpperCase())) {
    return {
      id: admin.id || "SUPER_ADMIN",
      name: admin.fullName || "System Administrator",
      role: admin.role.toUpperCase(),
      canSeeAll: true,
    };
  }
  return null;
}

export async function GET(request: Request) {
  try {
    const actor = await resolveComplaintsActor(request);
    if (!actor) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const statusParam = (searchParams.get("status") || "ALL").toUpperCase();
    const categoryParam = (searchParams.get("category") || "ALL").toUpperCase();
    const search = (searchParams.get("search") || "").trim();

    const scopeWhere: Prisma.GrievanceTicketWhereInput = actor.canSeeAll
      ? {}
      : { assignedTo: actor.id };

    const where: Prisma.GrievanceTicketWhereInput = { ...scopeWhere };
    if (statusParam !== "ALL" && Object.values(GrievanceStatus).includes(statusParam as GrievanceStatus)) {
      where.status = statusParam as GrievanceStatus;
    }
    if (categoryParam !== "ALL") {
      where.category = categoryParam;
    }
    if (search) {
      const normalized = search.replace(/^#+/, "");
      where.OR = [
        { ticketNumber: { contains: normalized, mode: "insensitive" } },
        { studentName: { contains: search, mode: "insensitive" } },
        { rollNumber: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const [tickets, staffList, pendingCount, inProgressCount, resolvedCount, totalCount] =
      await Promise.all([
        prisma.grievanceTicket.findMany({
          where,
          include: {
            assignedStaff: {
              select: {
                id: true,
                fullName: true,
                designation: true,
                department: true,
                role: true,
              },
            },
            history: {
              orderBy: { createdAt: "desc" },
              take: 5,
            },
          },
          orderBy: { createdAt: "desc" },
          take: 200,
        }),
        prisma.staff.findMany({
          where: { status: "ACTIVE" },
          select: {
            id: true,
            fullName: true,
            designation: true,
            department: true,
            role: true,
          },
          orderBy: { fullName: "asc" },
        }),
        prisma.grievanceTicket.count({ where: { ...scopeWhere, status: "PENDING" } }),
        prisma.grievanceTicket.count({ where: { ...scopeWhere, status: "IN_PROGRESS" } }),
        prisma.grievanceTicket.count({ where: { ...scopeWhere, status: "RESOLVED" } }),
        prisma.grievanceTicket.count({ where: scopeWhere }),
      ]);

    return NextResponse.json({
      success: true,
      canSeeAll: actor.canSeeAll,
      summary: {
        pending: pendingCount,
        inProgress: inProgressCount,
        resolved: resolvedCount,
        total: totalCount,
      },
      staff: staffList,
      tickets: tickets.map((t) => ({
        ...t,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
        history: t.history.map((h) => ({
          ...h,
          createdAt: h.createdAt.toISOString(),
        })),
      })),
    });
  } catch (error) {
    console.error("Webmaster Complaints GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load complaints." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const actor = await resolveComplaintsActor(request);
    if (!actor) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const ticketId = typeof body.ticketId === "string" ? body.ticketId.trim() : "";
    const statusRaw = body.status ? String(body.status).trim().toUpperCase() : "";
    const adminRemarks =
      typeof body.adminRemarks === "string" ? body.adminRemarks.trim().slice(0, 1000) : undefined;
    const assignedTo =
      body.assignedTo !== undefined && typeof body.assignedTo === "string"
        ? body.assignedTo.trim() || null
        : undefined;

    if (!ticketId) {
      return NextResponse.json(
        { success: false, message: "Ticket ID is required." },
        { status: 400 }
      );
    }

    const existing = await prisma.grievanceTicket.findUnique({
      where: { id: ticketId },
      select: { id: true, status: true, assignedTo: true },
    });
    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Complaint ticket not found." },
        { status: 404 }
      );
    }

    if (!actor.canSeeAll && existing.assignedTo !== actor.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden: Ticket is not assigned to you." },
        { status: 403 }
      );
    }

    const nextStatus =
      statusRaw && Object.values(GrievanceStatus).includes(statusRaw as GrievanceStatus)
        ? (statusRaw as GrievanceStatus)
        : existing.status;

    const updated = await prisma.$transaction(async (tx) => {
      const ticket = await tx.grievanceTicket.update({
        where: { id: existing.id },
        data: {
          status: nextStatus,
          ...(adminRemarks !== undefined ? { adminRemarks } : {}),
          ...(assignedTo !== undefined && actor.canSeeAll ? { assignedTo } : {}),
        },
        include: {
          assignedStaff: {
            select: {
              id: true,
              fullName: true,
              designation: true,
              department: true,
              role: true,
            },
          },
        },
      });

      await tx.grievanceHistory.create({
        data: {
          ticketId: existing.id,
          actorName: actor.name,
          actorRole: actor.role,
          fromStatus: existing.status,
          toStatus: nextStatus,
          remarks:
            adminRemarks ||
            (assignedTo !== undefined ? "Reassigned authorized staff." : `Status updated to ${nextStatus}.`),
        },
      });

      return ticket;
    });

    return NextResponse.json({
      success: true,
      message: `Ticket #${updated.ticketNumber} updated successfully.`,
      ticket: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Webmaster Complaints PATCH Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update complaint." },
      { status: 500 }
    );
  }
}
