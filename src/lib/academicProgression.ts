import { Prisma } from "@prisma/client";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import {
  getBearerToken,
  getUnifiedAdminSession,
  verifyStaffSession,
} from "@/lib/auth";
import { getAuthorizedStaff } from "@/lib/authorization";
import {
  DEFAULT_PROGRESSION_POLICY,
  isValidSemester,
  normalizeAdmissionType,
  normalizePolicy,
  partitionEligibleStudents,
  validateBulkPromotionPayload,
  validateConfigUpdatePayload,
  validateCorrectionSubmitPayload,
  type AcademicProgressionPolicy,
  type AdmissionTypeValue,
  type BulkPromotionCandidate,
} from "@/lib/academicProgressionRules";

export interface ProgressionActor {
  id: string;
  name: string;
  role: string;
}

export type ProgressionAuthResult =
  | { authorized: true; actor: ProgressionActor }
  | { authorized: false; status: 401 | 403; message: string };

const PROGRESSION_ALLOWED_ROLES = new Set(["WEBMASTER", "ADMIN", "SUPER_ADMIN"]);

export class ProgressionServiceError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "ProgressionServiceError";
    this.status = status;
  }
}

export async function resolveProgressionAdminActor(
  request: Request
): Promise<ProgressionAuthResult> {
  // 1. Check staff_session cookie or staff Bearer token
  const auth = await getAuthorizedStaff();
  if (auth) {
    const roleUpper = auth.session.role.toUpperCase();
    if (!PROGRESSION_ALLOWED_ROLES.has(roleUpper)) {
      return {
        authorized: false,
        status: 403,
        message: "Forbidden: Webmaster or Administrator authority required.",
      };
    }
    return {
      authorized: true,
      actor: {
        id: auth.session.staffId,
        name: auth.session.fullName,
        role: roleUpper,
      },
    };
  }

  // 2. Check unified admin_session cookie / Bearer token (/api/admin/login)
  const adminPayload = await getUnifiedAdminSession(request);
  if (adminPayload) {
    const roleUpper = adminPayload.role.toUpperCase();
    if (!PROGRESSION_ALLOWED_ROLES.has(roleUpper)) {
      return {
        authorized: false,
        status: 403,
        message: "Forbidden: Administrator authority required.",
      };
    }
    return {
      authorized: true,
      actor: {
        id: adminPayload.id || "SUPER_ADMIN",
        name: adminPayload.fullName || "System Administrator",
        role: roleUpper,
      },
    };
  }

  // 3. Distinguish authenticated non-privileged tokens from unauthenticated callers
  const cookieStore = await cookies();
  const hasAnyToken =
    Boolean(cookieStore.get("staff_session")?.value) ||
    Boolean(cookieStore.get("admin_session")?.value) ||
    Boolean(cookieStore.get("student_session")?.value) ||
    Boolean(await getBearerToken(request));

  if (hasAnyToken) {
    const bearer = await getBearerToken(request);
    const staffTokenCheck = bearer ? await verifyStaffSession(bearer) : null;
    if (staffTokenCheck && !PROGRESSION_ALLOWED_ROLES.has(staffTokenCheck.role.toUpperCase())) {
      return {
        authorized: false,
        status: 403,
        message: "Forbidden: Webmaster or Administrator authority required.",
      };
    }
  }

  return {
    authorized: false,
    status: 401,
    message: "Unauthorized: Webmaster or Administrator sign-in required.",
  };
}

export async function getAcademicProgressionPolicy(): Promise<
  AcademicProgressionPolicy & { updatedAt: string | null; updatedByName: string | null }
> {
  try {
    const record = await prisma.academicProgressionConfig.findUnique({
      where: { id: "default" },
    });
    if (!record) {
      return {
        ...DEFAULT_PROGRESSION_POLICY,
        updatedAt: null,
        updatedByName: null,
      };
    }
    const policy = normalizePolicy({
      activeSession: record.activeSession,
      semesterCycle: record.semesterCycle,
      batchRules: record.batchRules,
    });
    return {
      ...policy,
      updatedAt: record.updatedAt.toISOString(),
      updatedByName: record.updatedByName ?? null,
    };
  } catch (err) {
    console.error("AcademicProgressionConfig read fallback:", err);
    return {
      ...DEFAULT_PROGRESSION_POLICY,
      updatedAt: null,
      updatedByName: null,
    };
  }
}

export async function saveAcademicProgressionPolicy(
  body: unknown,
  actor: ProgressionActor
) {
  const parsed = validateConfigUpdatePayload(body);
  if (!parsed.valid) {
    throw new ProgressionServiceError(parsed.message, 400);
  }

  const saved = await prisma.academicProgressionConfig.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      activeSession: parsed.data.activeSession,
      semesterCycle: parsed.data.semesterCycle,
      batchRules: parsed.data.batchRules as unknown as Prisma.InputJsonValue,
      updatedById: actor.id,
      updatedByName: actor.name,
    },
    update: {
      activeSession: parsed.data.activeSession,
      semesterCycle: parsed.data.semesterCycle,
      batchRules: parsed.data.batchRules as unknown as Prisma.InputJsonValue,
      updatedById: actor.id,
      updatedByName: actor.name,
    },
  });

  return {
    ...normalizePolicy({
      activeSession: saved.activeSession,
      semesterCycle: saved.semesterCycle,
      batchRules: saved.batchRules,
    }),
    updatedAt: saved.updatedAt.toISOString(),
    updatedByName: saved.updatedByName ?? null,
  };
}

export async function getProgressionOverview() {
  const [
    config,
    activeStudents,
    departmentsTable,
    pendingCorrectionCount,
    totalPromotionsCount,
    correctionRequests,
    history,
  ] = await Promise.all([
    getAcademicProgressionPolicy(),
    prisma.student.findMany({
      where: { status: "ACTIVE" },
      select: {
        id: true,
        regNo: true,
        rollNo: true,
        fullName: true,
        department: true,
        admissionYear: true,
        admissionType: true,
        currentSemester: true,
        academicYear: true,
        status: true,
      },
      orderBy: [{ admissionYear: "desc" }, { rollNo: "asc" }],
    }),
    prisma.department.findMany({
      select: { name: true, code: true },
      orderBy: { name: "asc" },
    }),
    prisma.semesterCorrectionRequest.count({ where: { status: "PENDING" } }),
    prisma.semesterPromotionLog.count(),
    prisma.semesterCorrectionRequest.findMany({
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 60,
      include: {
        student: {
          select: {
            id: true,
            regNo: true,
            rollNo: true,
            fullName: true,
            email: true,
            department: true,
            currentSemester: true,
            admissionYear: true,
            admissionType: true,
            academicYear: true,
          },
        },
      },
    }),
    prisma.semesterPromotionLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const semTotals: Record<number, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
  };

  const batchMap = new Map<
    string,
    {
      admissionYear: number;
      admissionType: AdmissionTypeValue;
      total: number;
      semesters: Record<number, number>;
    }
  >();

  const deptMap = new Map<
    string,
    {
      department: string;
      total: number;
      semesters: Record<number, number>;
    }
  >();

  const deptNames = new Set<string>(departmentsTable.map((d) => d.name));

  for (const st of activeStudents) {
    const sem = isValidSemester(st.currentSemester) ? st.currentSemester : 1;
    semTotals[sem] = (semTotals[sem] || 0) + 1;
    deptNames.add(st.department);

    const admType = normalizeAdmissionType(st.admissionType);
    const batchKey = `${st.admissionYear}::${admType}`;
    const existingBatch = batchMap.get(batchKey) ?? {
      admissionYear: st.admissionYear,
      admissionType: admType,
      total: 0,
      semesters: {},
    };
    existingBatch.total += 1;
    existingBatch.semesters[sem] = (existingBatch.semesters[sem] || 0) + 1;
    batchMap.set(batchKey, existingBatch);

    const existingDept = deptMap.get(st.department) ?? {
      department: st.department,
      total: 0,
      semesters: {},
    };
    existingDept.total += 1;
    existingDept.semesters[sem] = (existingDept.semesters[sem] || 0) + 1;
    deptMap.set(st.department, existingDept);
  }

  return {
    config,
    summary: {
      totalActiveStudents: activeStudents.length,
      pendingCorrections: pendingCorrectionCount,
      totalPromotions: totalPromotionsCount,
      batchCount: batchMap.size,
      departmentCount: deptNames.size,
    },
    semesterDistribution: Object.entries(semTotals).map(([semester, count]) => ({
      semester: Number(semester),
      count,
    })),
    byBatch: Array.from(batchMap.values()).sort(
      (a, b) => b.admissionYear - a.admissionYear || a.admissionType.localeCompare(b.admissionType)
    ),
    byDepartment: Array.from(deptMap.values()).sort((a, b) =>
      a.department.localeCompare(b.department)
    ),
    departments: Array.from(deptNames).sort((a, b) => a.localeCompare(b)),
    correctionRequests: correctionRequests.map((r) => ({
      id: r.id,
      studentId: r.studentId,
      currentSemester: r.currentSemester,
      requestedSemester: r.requestedSemester,
      department: r.department,
      admissionYear: r.admissionYear,
      admissionType: r.admissionType,
      reason: r.reason,
      status: r.status,
      adminRemarks: r.adminRemarks,
      reviewedByName: r.reviewedByName,
      reviewedByRole: r.reviewedByRole,
      reviewedAt: r.reviewedAt?.toISOString() ?? null,
      createdAt: r.createdAt.toISOString(),
      student: r.student,
    })),
    history: history.map((h) => ({
      id: h.id,
      idempotencyKey: h.idempotencyKey,
      operationType: h.operationType,
      academicSession: h.academicSession,
      department: h.department,
      admissionYear: h.admissionYear,
      admissionType: h.admissionType,
      fromSemester: h.fromSemester,
      toSemester: h.toSemester,
      affectedCount: h.affectedCount,
      affectedStudents: h.affectedStudents,
      excludedStudentIds: h.excludedStudentIds,
      reason: h.reason,
      performedByName: h.performedByName,
      performedByRole: h.performedByRole,
      createdAt: h.createdAt.toISOString(),
    })),
  };
}

export async function previewOrExecuteBulkPromotion(
  body: unknown,
  actor: ProgressionActor
) {
  const parsed = validateBulkPromotionPayload(body);
  if (!parsed.valid) {
    throw new ProgressionServiceError(parsed.message, 400);
  }
  const input = parsed.data;
  const config = await getAcademicProgressionPolicy();
  const effectiveSession = input.academicSession || config.activeSession;

  const studentWhere: Prisma.StudentWhereInput = {
    status: "ACTIVE",
    currentSemester: input.fromSemester,
    ...(input.department !== "ALL" ? { department: input.department } : {}),
    ...(input.admissionYear !== null ? { admissionYear: input.admissionYear } : {}),
    ...(input.admissionType !== null ? { admissionType: input.admissionType } : {}),
  };

  if (input.dryRun) {
    const candidates = await prisma.student.findMany({
      where: studentWhere,
      select: {
        id: true,
        regNo: true,
        rollNo: true,
        fullName: true,
        department: true,
        admissionYear: true,
        admissionType: true,
        currentSemester: true,
        academicYear: true,
        status: true,
      },
      orderBy: [{ department: "asc" }, { rollNo: "asc" }],
    });

    const formatted: BulkPromotionCandidate[] = candidates.map((c) => ({
      ...c,
      admissionType: normalizeAdmissionType(c.admissionType),
    }));
    const { eligible, excluded } = partitionEligibleStudents(
      formatted,
      input.excludedStudentIds
    );

    return {
      dryRun: true,
      academicSession: effectiveSession,
      department: input.department,
      admissionYear: input.admissionYear,
      admissionType: input.admissionType,
      fromSemester: input.fromSemester,
      toSemester: input.toSemester,
      totalMatching: formatted.length,
      eligibleCount: eligible.length,
      excludedCount: excluded.length,
      students: formatted,
    };
  }

  const key = input.idempotencyKey!;

  return prisma.$transaction(async (tx) => {
    const existingLog = await tx.semesterPromotionLog.findUnique({
      where: { idempotencyKey: key },
    });
    if (existingLog) {
      return {
        dryRun: false,
        duplicate: true,
        message: "This bulk promotion was already processed. Duplicate execution skipped.",
        log: {
          ...existingLog,
          createdAt: existingLog.createdAt.toISOString(),
        },
      };
    }

    const candidates = await tx.student.findMany({
      where: studentWhere,
      select: {
        id: true,
        regNo: true,
        rollNo: true,
        fullName: true,
        department: true,
        admissionYear: true,
        admissionType: true,
        currentSemester: true,
        academicYear: true,
        status: true,
      },
      orderBy: [{ department: "asc" }, { rollNo: "asc" }],
    });

    const { eligible, excluded } = partitionEligibleStudents(
      candidates,
      input.excludedStudentIds
    );

    if (eligible.length === 0) {
      throw new ProgressionServiceError(
        "No eligible students remain after exclusions.",
        400
      );
    }

    const eligibleIds = eligible.map((s) => s.id);
    const updated = await tx.student.updateMany({
      where: {
        id: { in: eligibleIds },
        currentSemester: input.fromSemester,
        status: "ACTIVE",
      },
      data: {
        currentSemester: input.toSemester,
      },
    });

    if (updated.count !== eligibleIds.length) {
      throw new ProgressionServiceError(
        "Student semester state changed concurrently during promotion. Refresh preview and try again.",
        409
      );
    }

    const affectedSnapshot = eligible.map((s) => ({
      studentId: s.id,
      regNo: s.regNo,
      rollNo: s.rollNo,
      fullName: s.fullName,
      department: s.department,
      previousSemester: s.currentSemester,
      newSemester: input.toSemester,
    }));

    const log = await tx.semesterPromotionLog.create({
      data: {
        idempotencyKey: key,
        operationType: "BULK_PROMOTION",
        academicSession: effectiveSession,
        department: input.department,
        admissionYear: input.admissionYear,
        admissionType: input.admissionType,
        fromSemester: input.fromSemester,
        toSemester: input.toSemester,
        affectedCount: eligible.length,
        affectedStudents: affectedSnapshot as unknown as Prisma.InputJsonValue,
        excludedStudentIds: excluded.map((e) => e.id),
        reason:
          input.reason ||
          `Bulk promotion Sem ${input.fromSemester} → Sem ${input.toSemester} (${effectiveSession})`,
        performedById: actor.id,
        performedByName: actor.name,
        performedByRole: actor.role,
      },
    });

    return {
      dryRun: false,
      duplicate: false,
      message: `Promoted ${eligible.length} student(s) from Semester ${input.fromSemester} to Semester ${input.toSemester}.`,
      log: {
        ...log,
        createdAt: log.createdAt.toISOString(),
      },
    };
  });
}

export async function reviewOrUpdateCorrection(
  body: unknown,
  actor: ProgressionActor
) {
  if (!body || typeof body !== "object") {
    throw new ProgressionServiceError("Invalid JSON payload.", 400);
  }
  const rec = body as Record<string, unknown>;
  const action = String(rec.action || "").trim().toUpperCase();
  const config = await getAcademicProgressionPolicy();

  if (action === "MANUAL_UPDATE") {
    const studentId = typeof rec.studentId === "string" ? rec.studentId.trim() : "";
    const targetSemester = Number(rec.targetSemester);
    const reason = typeof rec.reason === "string" ? rec.reason.trim() : "";

    if (!studentId) {
      throw new ProgressionServiceError("Student ID is required.", 400);
    }
    if (!isValidSemester(targetSemester)) {
      throw new ProgressionServiceError("Target semester must be between 1 and 8.", 400);
    }
    if (reason.length < 5 || reason.length > 500) {
      throw new ProgressionServiceError("Provide an administrative reason (5 to 500 characters).", 400);
    }

    const idempotencyKey =
      typeof rec.idempotencyKey === "string" && rec.idempotencyKey.trim().length >= 8
        ? rec.idempotencyKey.trim()
        : `manual-${studentId}-${targetSemester}-${Date.now()}`;

    return prisma.$transaction(async (tx) => {
      const existing = await tx.semesterPromotionLog.findUnique({
        where: { idempotencyKey },
      });
      if (existing) {
        return { duplicate: true, message: "Update already applied.", log: existing };
      }

      const student = await tx.student.findUnique({
        where: { id: studentId },
        select: {
          id: true,
          regNo: true,
          rollNo: true,
          fullName: true,
          department: true,
          admissionYear: true,
          admissionType: true,
          currentSemester: true,
          academicYear: true,
        },
      });
      if (!student) {
        throw new ProgressionServiceError("Student record not found.", 404);
      }
      if (student.currentSemester === targetSemester) {
        throw new ProgressionServiceError(
          `Student is already in Semester ${targetSemester}.`,
          400
        );
      }

      const updated = await tx.student.updateMany({
        where: { id: student.id, currentSemester: student.currentSemester },
        data: { currentSemester: targetSemester },
      });
      if (updated.count !== 1) {
        throw new ProgressionServiceError(
          "Student record changed concurrently. Refresh and retry.",
          409
        );
      }

      const log = await tx.semesterPromotionLog.create({
        data: {
          idempotencyKey,
          operationType: "MANUAL_OVERRIDE",
          academicSession: config.activeSession,
          department: student.department,
          admissionYear: student.admissionYear,
          admissionType: student.admissionType,
          fromSemester: student.currentSemester,
          toSemester: targetSemester,
          affectedCount: 1,
          affectedStudents: [
            {
              studentId: student.id,
              regNo: student.regNo,
              rollNo: student.rollNo,
              fullName: student.fullName,
              department: student.department,
              previousSemester: student.currentSemester,
              newSemester: targetSemester,
            },
          ] as unknown as Prisma.InputJsonValue,
          excludedStudentIds: [],
          reason,
          performedById: actor.id,
          performedByName: actor.name,
          performedByRole: actor.role,
        },
      });

      return {
        duplicate: false,
        message: `Updated ${student.fullName} (${student.rollNo}) from Sem ${student.currentSemester} to Sem ${targetSemester}.`,
        log: { ...log, createdAt: log.createdAt.toISOString() },
      };
    });
  }

  if (action !== "APPROVE" && action !== "REJECT") {
    throw new ProgressionServiceError(
      "Action must be APPROVE, REJECT, or MANUAL_UPDATE.",
      400
    );
  }

  const requestId = typeof rec.requestId === "string" ? rec.requestId.trim() : "";
  const adminRemarks = typeof rec.adminRemarks === "string" ? rec.adminRemarks.trim().slice(0, 500) : "";

  if (!requestId) {
    throw new ProgressionServiceError("Correction request ID is required.", 400);
  }
  if (action === "REJECT" && adminRemarks.length < 5) {
    throw new ProgressionServiceError(
      "Please enter a short rejection remark (at least 5 characters).",
      400
    );
  }

  return prisma.$transaction(async (tx) => {
    const reqRecord = await tx.semesterCorrectionRequest.findUnique({
      where: { id: requestId },
      include: {
        student: {
          select: {
            id: true,
            regNo: true,
            rollNo: true,
            fullName: true,
            department: true,
            admissionYear: true,
            admissionType: true,
            currentSemester: true,
          },
        },
      },
    });
    if (!reqRecord) {
      throw new ProgressionServiceError("Correction request not found.", 404);
    }
    if (reqRecord.status !== "PENDING") {
      throw new ProgressionServiceError(
        `This correction request is already ${reqRecord.status.toLowerCase()}.`,
        409
      );
    }

    const now = new Date();
    const nextStatus = action === "APPROVE" ? "APPROVED" : "REJECTED";
    const resolvedRemarks =
      adminRemarks ||
      (action === "APPROVE"
        ? `Approved correction to Semester ${reqRecord.requestedSemester}.`
        : "Rejected by administrator.");

    const marked = await tx.semesterCorrectionRequest.updateMany({
      where: { id: reqRecord.id, status: "PENDING" },
      data: {
        status: nextStatus,
        adminRemarks: resolvedRemarks,
        reviewedById: actor.id,
        reviewedByName: actor.name,
        reviewedByRole: actor.role,
        reviewedAt: now,
      },
    });
    if (marked.count !== 1) {
      throw new ProgressionServiceError(
        "Correction request was already reviewed concurrently.",
        409
      );
    }

    let logCreated = null;
    let finalSemester = reqRecord.student.currentSemester;
    if (action === "APPROVE") {
      const overrideTarget =
        rec.targetSemester !== undefined && rec.targetSemester !== null
          ? Number(rec.targetSemester)
          : reqRecord.requestedSemester;

      if (!isValidSemester(overrideTarget)) {
        throw new ProgressionServiceError("Target semester must be between 1 and 8.", 400);
      }

      const previousSemester = reqRecord.student.currentSemester;
      finalSemester = overrideTarget;
      if (previousSemester !== overrideTarget) {
        const updatedStudent = await tx.student.updateMany({
          where: { id: reqRecord.studentId, currentSemester: previousSemester },
          data: { currentSemester: overrideTarget },
        });
        if (updatedStudent.count !== 1) {
          throw new ProgressionServiceError(
            "Student semester changed concurrently while approving.",
            409
          );
        }

        const logKey = `correction-${reqRecord.id}`;
        const existingLog = await tx.semesterPromotionLog.findUnique({
          where: { idempotencyKey: logKey },
        });
        if (!existingLog) {
          logCreated = await tx.semesterPromotionLog.create({
            data: {
              idempotencyKey: logKey,
              operationType: "CORRECTION_APPROVAL",
              academicSession: config.activeSession,
              department: reqRecord.student.department,
              admissionYear: reqRecord.student.admissionYear,
              admissionType: reqRecord.student.admissionType,
              fromSemester: previousSemester,
              toSemester: overrideTarget,
              affectedCount: 1,
              affectedStudents: [
                {
                  studentId: reqRecord.student.id,
                  regNo: reqRecord.student.regNo,
                  rollNo: reqRecord.student.rollNo,
                  fullName: reqRecord.student.fullName,
                  department: reqRecord.student.department,
                  previousSemester,
                  newSemester: overrideTarget,
                },
              ] as unknown as Prisma.InputJsonValue,
              excludedStudentIds: [],
              reason: `Correction #${reqRecord.id}: ${resolvedRemarks}`,
              performedById: actor.id,
              performedByName: actor.name,
              performedByRole: actor.role,
            },
          });
        }
      }
    }

    return {
      message:
        action === "APPROVE"
          ? `Correction approved and student updated to Semester ${finalSemester}.`
          : "Correction request rejected.",
      status: nextStatus,
      finalSemester,
      logId: logCreated?.id ?? null,
    };
  });
}

export async function lookupStudentsForProgression(query: string) {
  const clean = query.trim();
  const students = await prisma.student.findMany({
    where: {
      status: "ACTIVE",
      ...(clean
        ? {
            OR: [
              { fullName: { contains: clean, mode: "insensitive" } },
              { rollNo: { contains: clean, mode: "insensitive" } },
              { regNo: { contains: clean, mode: "insensitive" } },
              { department: { contains: clean, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    select: {
      id: true,
      regNo: true,
      rollNo: true,
      fullName: true,
      department: true,
      admissionYear: true,
      admissionType: true,
      currentSemester: true,
      academicYear: true,
      status: true,
    },
    orderBy: [{ admissionYear: "desc" }, { rollNo: "asc" }],
    take: 50,
  });

  return students;
}

export async function getStudentCorrectionState(studentId: string) {
  const [student, requests, config] = await Promise.all([
    prisma.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        regNo: true,
        rollNo: true,
        fullName: true,
        department: true,
        branch: true,
        admissionYear: true,
        admissionType: true,
        currentSemester: true,
        academicYear: true,
      },
    }),
    prisma.semesterCorrectionRequest.findMany({
      where: { studentId },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    getAcademicProgressionPolicy(),
  ]);

  if (!student) {
    throw new ProgressionServiceError("Student record not found.", 404);
  }

  return {
    student,
    activeSession: config.activeSession,
    semesterCycle: config.semesterCycle,
    requests: requests.map((r) => ({
      id: r.id,
      currentSemester: r.currentSemester,
      requestedSemester: r.requestedSemester,
      reason: r.reason,
      status: r.status,
      adminRemarks: r.adminRemarks,
      reviewedByName: r.reviewedByName,
      reviewedAt: r.reviewedAt?.toISOString() ?? null,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}

export async function submitStudentCorrection(studentId: string, body: unknown) {
  return prisma.$transaction(async (tx) => {
    const student = await tx.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        department: true,
        admissionYear: true,
        admissionType: true,
        currentSemester: true,
      },
    });
    if (!student) {
      throw new ProgressionServiceError("Student record not found.", 404);
    }

    const parsed = validateCorrectionSubmitPayload(body, student.currentSemester);
    if (!parsed.valid) {
      throw new ProgressionServiceError(parsed.message, 400);
    }

    const existingPending = await tx.semesterCorrectionRequest.findFirst({
      where: { studentId, status: "PENDING" },
      select: { id: true },
    });
    if (existingPending) {
      throw new ProgressionServiceError(
        "You already have a pending semester correction request under review.",
        409
      );
    }

    const created = await tx.semesterCorrectionRequest.create({
      data: {
        studentId: student.id,
        currentSemester: student.currentSemester,
        requestedSemester: parsed.requestedSemester,
        department: student.department,
        admissionYear: student.admissionYear,
        admissionType: student.admissionType,
        reason: parsed.reason,
        status: "PENDING",
      },
    });

    return {
      id: created.id,
      currentSemester: created.currentSemester,
      requestedSemester: created.requestedSemester,
      reason: created.reason,
      status: created.status,
      adminRemarks: created.adminRemarks,
      reviewedByName: created.reviewedByName,
      reviewedAt: null,
      createdAt: created.createdAt.toISOString(),
    };
  });
}
