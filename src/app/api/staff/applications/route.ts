import { NextResponse } from "next/server";
import type { Prisma, VerificationStatus } from "@prisma/client";
import prisma from "@/lib/prisma";
import { resolveVerificationActor } from "@/lib/accountVerification";
import {
  executeStaffApplicationTransition,
  formatApplicationStatusPayload,
  type ApplicationAction,
} from "@/lib/applicationService";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set([
  "ALL",
  "PENDING",
  "UNDER_REVIEW",
  "NEEDS_CORRECTION",
  "APPROVED",
  "REJECTED",
  "CANCELLED",
]);

const ALLOWED_ACTIONS = new Set<ApplicationAction>([
  "START_REVIEW",
  "NEEDS_CORRECTION",
  "APPROVE",
  "REJECT",
  "CANCEL",
  "RESTRICTION_CLEARED",
  "ASSIGN_VERIFIER",
  "RETRY_EMAIL",
]);

export async function GET(request: Request) {
  try {
    const auth = await resolveVerificationActor(request);
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const { searchParams } = new URL(request.url);
    const statusParam = (searchParams.get("status") || "ALL").toUpperCase();
    const department = (searchParams.get("department") || "").trim();
    const search = (searchParams.get("search") || "").trim();

    if (!ALLOWED_STATUSES.has(statusParam)) {
      return NextResponse.json(
        { success: false, message: "Invalid status filter." },
        { status: 400 }
      );
    }

    const scopeWhere: Prisma.PendingApplicationWhereInput = auth.actor.isAdmin
      ? {}
      : { assignedVerifierId: auth.actor.id };

    const where: Prisma.PendingApplicationWhereInput = { ...scopeWhere };
    if (statusParam !== "ALL") {
      where.status = statusParam as VerificationStatus;
    }
    if (department && department !== "ALL") {
      where.department = department;
    }
    if (search) {
      where.OR = [
        { applicationRef: { contains: search, mode: "insensitive" } },
        { fullName: { contains: search, mode: "insensitive" } },
        { regNo: { contains: search, mode: "insensitive" } },
        { rollNo: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    const [applications, counts] = await Promise.all([
      prisma.pendingApplication.findMany({
        where,
        include: {
          auditLogs: {
            orderBy: { createdAt: "desc" },
            take: 30,
          },
        },
        orderBy: [{ submittedAt: "desc" }],
        take: 200,
      }),
      prisma.pendingApplication.groupBy({
        by: ["status"],
        where: scopeWhere,
        _count: { _all: true },
      }),
    ]);

    const summary = {
      pending: 0,
      underReview: 0,
      needsCorrection: 0,
      approved: 0,
      rejected: 0,
      cancelled: 0,
      total: 0,
    };
    for (const c of counts) {
      const n = c._count._all;
      summary.total += n;
      if (c.status === "PENDING") summary.pending = n;
      else if (c.status === "UNDER_REVIEW") summary.underReview = n;
      else if (c.status === "NEEDS_CORRECTION") summary.needsCorrection = n;
      else if (c.status === "APPROVED") summary.approved = n;
      else if (c.status === "REJECTED") summary.rejected = n;
      else if (c.status === "CANCELLED") summary.cancelled = n;
    }

    return NextResponse.json({
      success: true,
      actor: auth.actor,
      summary,
      applications: applications.map(formatApplicationStatusPayload),
    });
  } catch (error) {
    console.error("Staff Applications GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load registration applications." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await resolveVerificationActor(request);
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const applicationId = String(body.id ?? "").trim();
    const action = String(body.action ?? "").toUpperCase() as ApplicationAction;
    if (!applicationId || !ALLOWED_ACTIONS.has(action)) {
      return NextResponse.json(
        { success: false, message: "Valid application ID and action are required." },
        { status: 400 }
      );
    }

    const result = await executeStaffApplicationTransition({
      applicationId,
      action,
      actor: auth.actor,
      note: typeof body.note === "string" ? body.note : undefined,
      flaggedFields: Array.isArray(body.flaggedFields) ? body.flaggedFields : undefined,
      verifierId: typeof body.verifierId === "string" ? body.verifierId : null,
    });

    if (!result.ok) {
      return NextResponse.json(
        { success: false, message: result.message },
        { status: result.status }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      application: result.application,
      accountCreated: result.accountCreated,
      emailStatus: result.emailStatus,
    });
  } catch (error) {
    console.error("Staff Applications PATCH Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update application status." },
      { status: 500 }
    );
  }
}
