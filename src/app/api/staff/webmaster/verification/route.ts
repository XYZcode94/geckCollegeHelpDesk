import { NextResponse } from "next/server";
import { VerificationStatus, Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import {
  resolveVerificationActor,
  STUDENT_OFFICIAL_FIELDS,
  STAFF_OFFICIAL_FIELDS,
} from "@/lib/accountVerification";

export const dynamic = "force-dynamic";

const ALLOWED_STATUS_FILTERS = new Set(["ALL", "PENDING", "NEEDS_CORRECTION", "APPROVED"]);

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
    const type = (searchParams.get("type") || "STUDENT").toUpperCase() === "STAFF" ? "STAFF" : "STUDENT";
    const statusParam = (searchParams.get("status") || "ALL").toUpperCase();
    const department = (searchParams.get("department") || "").trim();
    const search = (searchParams.get("search") || "").trim();

    if (!ALLOWED_STATUS_FILTERS.has(statusParam)) {
      return NextResponse.json(
        { success: false, message: "Invalid status filter." },
        { status: 400 }
      );
    }

    const scopeWhereStudent: Prisma.StudentWhereInput = auth.actor.isAdmin
      ? {}
      : { assignedVerifierId: auth.actor.id };
    const scopeWhereStaff: Prisma.StaffWhereInput = auth.actor.isAdmin
      ? {}
      : { assignedVerifierId: auth.actor.id };

    const [
      studentPending,
      studentFlagged,
      studentApproved,
      staffPending,
      staffFlagged,
      staffApproved,
      verifierStaff,
      departmentsTable,
    ] = await Promise.all([
      prisma.student.count({ where: { ...scopeWhereStudent, verificationStatus: "PENDING" } }),
      prisma.student.count({ where: { ...scopeWhereStudent, verificationStatus: "NEEDS_CORRECTION" } }),
      prisma.student.count({ where: { ...scopeWhereStudent, verificationStatus: "APPROVED" } }),
      prisma.staff.count({ where: { ...scopeWhereStaff, verificationStatus: "PENDING" } }),
      prisma.staff.count({ where: { ...scopeWhereStaff, verificationStatus: "NEEDS_CORRECTION" } }),
      prisma.staff.count({ where: { ...scopeWhereStaff, verificationStatus: "APPROVED" } }),
      prisma.staff.findMany({
        where: { status: "ACTIVE" },
        select: {
          id: true,
          fullName: true,
          employeeId: true,
          department: true,
          designation: true,
          role: true,
        },
        orderBy: [{ fullName: "asc" }],
      }),
      prisma.department.findMany({
        select: { name: true },
        orderBy: { name: "asc" },
      }),
    ]);

    const verifierMap = new Map(verifierStaff.map((s) => [s.id, s]));

    if (type === "STUDENT") {
      const where: Prisma.StudentWhereInput = { ...scopeWhereStudent };
      if (statusParam !== "ALL") {
        where.verificationStatus = statusParam as VerificationStatus;
      }
      if (department && department !== "ALL") {
        where.department = department;
      }
      if (search) {
        where.OR = [
          { fullName: { contains: search, mode: "insensitive" } },
          { regNo: { contains: search, mode: "insensitive" } },
          { rollNo: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
        ];
      }

      const students = await prisma.student.findMany({
        where,
        select: {
          id: true,
          fullName: true,
          regNo: true,
          rollNo: true,
          email: true,
          phone: true,
          gender: true,
          department: true,
          branch: true,
          admissionType: true,
          admissionYear: true,
          currentSemester: true,
          academicYear: true,
          residenceType: true,
          hostelName: true,
          roomNumber: true,
          profileImage: true,
          status: true,
          verificationStatus: true,
          verificationNote: true,
          verificationFlaggedFields: true,
          assignedVerifierId: true,
          verifiedByName: true,
          verifiedAt: true,
          verificationSubmittedAt: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: [{ verificationSubmittedAt: "desc" }, { updatedAt: "desc" }],
        take: 200,
      });

      return NextResponse.json({
        success: true,
        type: "STUDENT",
        actor: { isAdmin: auth.actor.isAdmin, name: auth.actor.name, role: auth.actor.role },
        summary: {
          student: {
            pending: studentPending,
            needsCorrection: studentFlagged,
            approved: studentApproved,
            total: studentPending + studentFlagged + studentApproved,
          },
          staff: {
            pending: staffPending,
            needsCorrection: staffFlagged,
            approved: staffApproved,
            total: staffPending + staffFlagged + staffApproved,
          },
        },
        departments: departmentsTable.map((d) => d.name),
        verifiers: verifierStaff,
        officialFields: STUDENT_OFFICIAL_FIELDS,
        records: students.map((st) => ({
          ...st,
          assignedVerifier: st.assignedVerifierId ? verifierMap.get(st.assignedVerifierId) || null : null,
          verifiedAt: st.verifiedAt?.toISOString() ?? null,
          verificationSubmittedAt: st.verificationSubmittedAt?.toISOString() ?? null,
          createdAt: st.createdAt.toISOString(),
          updatedAt: st.updatedAt.toISOString(),
        })),
      });
    }

    const where: Prisma.StaffWhereInput = { ...scopeWhereStaff };
    if (statusParam !== "ALL") {
      where.verificationStatus = statusParam as VerificationStatus;
    }
    if (department && department !== "ALL") {
      where.department = department;
    }
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { employeeId: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { designation: { contains: search, mode: "insensitive" } },
      ];
    }

    const staffRecords = await prisma.staff.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        employeeId: true,
        email: true,
        phone: true,
        department: true,
        designation: true,
        role: true,
        employmentType: true,
        avatarUrl: true,
        status: true,
        verificationStatus: true,
        verificationNote: true,
        verificationFlaggedFields: true,
        assignedVerifierId: true,
        verifiedByName: true,
        verifiedAt: true,
        verificationSubmittedAt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: [{ verificationSubmittedAt: "desc" }, { updatedAt: "desc" }],
      take: 200,
    });

    return NextResponse.json({
      success: true,
      type: "STAFF",
      actor: { isAdmin: auth.actor.isAdmin, name: auth.actor.name, role: auth.actor.role },
      summary: {
        student: {
          pending: studentPending,
          needsCorrection: studentFlagged,
          approved: studentApproved,
          total: studentPending + studentFlagged + studentApproved,
        },
        staff: {
          pending: staffPending,
          needsCorrection: staffFlagged,
          approved: staffApproved,
          total: staffPending + staffFlagged + staffApproved,
        },
      },
      departments: departmentsTable.map((d) => d.name),
      verifiers: verifierStaff,
      officialFields: STAFF_OFFICIAL_FIELDS,
      records: staffRecords.map((st) => ({
        ...st,
        assignedVerifier: st.assignedVerifierId ? verifierMap.get(st.assignedVerifierId) || null : null,
        verifiedAt: st.verifiedAt?.toISOString() ?? null,
        verificationSubmittedAt: st.verificationSubmittedAt?.toISOString() ?? null,
        createdAt: st.createdAt.toISOString(),
        updatedAt: st.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Verification Console GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load verification records." },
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

    const type = String(body.type || "STUDENT").toUpperCase() === "STAFF" ? "STAFF" : "STUDENT";
    const action = String(body.action || "").toUpperCase();
    const targetId = typeof body.id === "string" ? body.id.trim() : "";
    const note = typeof body.note === "string" ? body.note.trim().slice(0, 1000) : "";
    const flaggedFields = Array.isArray(body.flaggedFields)
      ? body.flaggedFields
          .filter((f: unknown): f is string => typeof f === "string" && f.trim().length > 0)
          .slice(0, 15)
      : [];

    if (!targetId) {
      return NextResponse.json(
        { success: false, message: "Account ID is required." },
        { status: 400 }
      );
    }

    if (!["APPROVE", "FLAG", "NEEDS_CORRECTION", "REOPEN", "ASSIGN_VERIFIER"].includes(action)) {
      return NextResponse.json(
        { success: false, message: "Invalid action." },
        { status: 400 }
      );
    }

    if (action === "ASSIGN_VERIFIER" && !auth.actor.isAdmin) {
      return NextResponse.json(
        { success: false, message: "Only Webmaster or Administrator can assign verifier staff." },
        { status: 403 }
      );
    }

    if ((action === "FLAG" || action === "NEEDS_CORRECTION") && note.length < 5) {
      return NextResponse.json(
        {
          success: false,
          message: "Please write a clear note (at least 5 characters) explaining what is wrong.",
        },
        { status: 400 }
      );
    }

    // Verify scope if non-admin assigned verifier
    if (!auth.actor.isAdmin) {
      const existing =
        type === "STUDENT"
          ? await prisma.student.findUnique({
              where: { id: targetId },
              select: { assignedVerifierId: true },
            })
          : await prisma.staff.findUnique({
              where: { id: targetId },
              select: { assignedVerifierId: true },
            });
      if (!existing || existing.assignedVerifierId !== auth.actor.id) {
        return NextResponse.json(
          { success: false, message: "Forbidden: This account is not assigned to you." },
          { status: 403 }
        );
      }
    }

    const now = new Date();
    let updateData: Record<string, unknown> = {};
    let message = "";

    if (action === "APPROVE") {
      updateData = {
        verificationStatus: "APPROVED" as VerificationStatus,
        verificationNote: note || null,
        verificationFlaggedFields: [],
        verifiedById: auth.actor.id,
        verifiedByName: auth.actor.name,
        verifiedAt: now,
      };
      message = "Account approved and verified.";
    } else if (action === "FLAG" || action === "NEEDS_CORRECTION") {
      updateData = {
        verificationStatus: "NEEDS_CORRECTION" as VerificationStatus,
        verificationNote: note,
        verificationFlaggedFields: flaggedFields,
        verifiedById: auth.actor.id,
        verifiedByName: auth.actor.name,
        verifiedAt: null,
      };
      message = "Account flagged for correction with your note.";
    } else if (action === "REOPEN") {
      updateData = {
        verificationStatus: "PENDING" as VerificationStatus,
        verificationNote: note || null,
        verificationFlaggedFields: [],
        verifiedAt: null,
      };
      message = "Account moved back to Pending review.";
    } else if (action === "ASSIGN_VERIFIER") {
      const verifierId =
        typeof body.verifierId === "string" && body.verifierId.trim().length > 0
          ? body.verifierId.trim()
          : null;
      if (verifierId) {
        const exists = await prisma.staff.findUnique({
          where: { id: verifierId },
          select: { id: true, fullName: true },
        });
        if (!exists) {
          return NextResponse.json(
            { success: false, message: "Selected verifier staff not found." },
            { status: 404 }
          );
        }
        message = `Assigned ${exists.fullName} as verifier.`;
      } else {
        message = "Verifier unassigned (Webmaster handles directly).";
      }
      updateData = { assignedVerifierId: verifierId };
    }

    if (type === "STUDENT") {
      await prisma.student.update({
        where: { id: targetId },
        data: updateData,
      });
    } else {
      await prisma.staff.update({
        where: { id: targetId },
        data: updateData,
      });
    }

    return NextResponse.json({ success: true, message });
  } catch (error) {
    console.error("Verification Console PATCH Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update verification status." },
      { status: 500 }
    );
  }
}
