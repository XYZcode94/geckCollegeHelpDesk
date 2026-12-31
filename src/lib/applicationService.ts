import bcrypt from "bcryptjs";
import { Prisma, type VerificationStatus } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getAcademicProgressionPolicy } from "@/lib/academicProgression";
import { resolveSignupSemester } from "@/lib/academicProgressionRules";
import {
  buildDedupeKey,
  dispatchRegistrationEmail,
  type EmailLogAdapter,
  type RegistrationEmailTemplate,
} from "@/lib/registrationEmails";
import {
  evaluateDuplicateConflict,
  generateApplicationRef,
  validateRegistrationInput,
  type RegistrationStep,
} from "@/lib/studentRegistration";

export type ApplicationAction =
  | "START_REVIEW"
  | "NEEDS_CORRECTION"
  | "APPROVE"
  | "REJECT"
  | "CANCEL"
  | "RESTRICTION_CLEARED"
  | "ASSIGN_VERIFIER"
  | "RETRY_EMAIL";

export interface ServiceActor {
  id: string;
  name: string;
  role: string;
  isAdmin: boolean;
}

/**
 * Prisma-backed EmailLogAdapter:
 * - Skips sending ONLY when status === "SENT".
 * - Allows safe retries on previously "FAILED" entries and increments `attempts`.
 */
export function createPrismaEmailLogAdapter(): EmailLogAdapter {
  return {
    hasSent: async (dedupeKey: string) => {
      const existing = await prisma.emailNotificationLog.findUnique({
        where: { dedupeKey },
        select: { status: true },
      });
      return existing?.status === "SENT";
    },
    record: async (entry) => {
      await prisma.emailNotificationLog.upsert({
        where: { dedupeKey: entry.dedupeKey },
        create: {
          dedupeKey: entry.dedupeKey,
          recipientEmail: entry.recipientEmail,
          templateType: entry.templateType,
          referenceId: entry.referenceId,
          status: entry.status,
          errorMessage: entry.errorMessage ?? null,
          attempts: 1,
          sentAt: entry.sentAt ?? null,
        },
        update: {
          status: entry.status,
          errorMessage: entry.errorMessage ?? null,
          attempts: { increment: 1 },
          sentAt: entry.sentAt ?? null,
        },
      });
    },
  };
}

export function deriveNextAction(params: {
  status: VerificationStatus;
  accountCreated: boolean;
  reRegistrationBlocked: boolean;
}): string {
  const { status, accountCreated, reRegistrationBlocked } = params;
  if (status === "APPROVED") {
    return accountCreated
      ? "Account created. You can now sign in with your registered email, roll number, or registration number."
      : "Application approved. Account creation is still finalizing—please check back shortly.";
  }
  if (status === "PENDING") {
    return "Waiting for staff verification. You may update your application details until review starts.";
  }
  if (status === "UNDER_REVIEW") {
    return "A staff verifier is currently reviewing your application. You will be notified by email once updated.";
  }
  if (status === "NEEDS_CORRECTION") {
    return "Please review staff remarks, update the flagged fields, and resubmit your application.";
  }
  if (status === "REJECTED") {
    return reRegistrationBlocked
      ? "Application rejected. Re-registration with this Roll Number or Email is blocked until cleared by the Webmaster."
      : "Application rejected. The restriction has been cleared—you may submit a fresh application.";
  }
  return "Application cancelled. Contact the Admission Cell if you need assistance.";
}

export function formatApplicationStatusPayload(app: {
  id: string;
  applicationRef: string;
  fullName: string;
  regNo: string;
  rollNo: string;
  email: string;
  phone: string | null;
  emailVerified?: boolean;
  emailVerifiedAt?: Date | null;
  phoneVerified?: boolean;
  phoneVerifiedAt?: Date | null;
  gender: string;
  department: string;
  branch: string;
  admissionType: string;
  admissionYear: number;
  currentSemester: number;
  academicYear: string;
  residenceType: string;
  hostelName: string | null;
  roomNumber: string | null;
  house?: string | null;
  profileImage: string | null;
  documents: Prisma.JsonValue | null;
  status: VerificationStatus;
  flaggedFields: string[];
  staffRemarks: string | null;
  rejectionReason: string | null;
  reRegistrationBlocked: boolean;
  reviewedByName: string | null;
  reviewedAt: Date | null;
  approvedStudentId: string | null;
  accountCreatedAt: Date | null;
  submittedAt: Date;
  updatedAt: Date;
  auditLogs?: {
    id: string;
    action: string;
    actorName: string | null;
    actorRole: string | null;
    note: string | null;
    changedFields: string[];
    createdAt: Date;
  }[];
}) {
  const accountCreated = Boolean(app.approvedStudentId && app.accountCreatedAt);
  const canEdit = app.status === "PENDING" || app.status === "NEEDS_CORRECTION";

  return {
    id: app.id,
    applicationRef: app.applicationRef,
    fullName: app.fullName,
    regNo: app.regNo,
    rollNo: app.rollNo,
    email: app.email,
    phone: app.phone,
    emailVerified: Boolean(app.emailVerified),
    emailVerifiedAt: app.emailVerifiedAt?.toISOString() ?? null,
    phoneVerified: Boolean(app.phoneVerified),
    phoneVerifiedAt: app.phoneVerifiedAt?.toISOString() ?? null,
    gender: app.gender,
    department: app.department,
    branch: app.branch,
    admissionType: app.admissionType,
    admissionYear: app.admissionYear,
    currentSemester: app.currentSemester,
    academicYear: app.academicYear,
    residenceType: app.residenceType,
    hostelName: app.hostelName,
    roomNumber: app.roomNumber,
    house: app.house ?? null,
    profileImage: app.profileImage,
    documents: Array.isArray(app.documents) ? app.documents : [],
    status: app.status,
    flaggedFields: app.flaggedFields,
    staffRemarks: app.staffRemarks,
    rejectionReason: app.rejectionReason,
    reRegistrationBlocked: app.reRegistrationBlocked,
    canEdit,
    accountCreated,
    // Never claim APPROVED means active account until approvedStudentId & accountCreatedAt are set
    displayStatus:
      app.status === "APPROVED" && !accountCreated
        ? "APPROVED_PENDING_ACCOUNT"
        : app.status,
    nextAction: deriveNextAction({
      status: app.status,
      accountCreated,
      reRegistrationBlocked: app.reRegistrationBlocked,
    }),
    reviewedByName: app.reviewedByName,
    reviewedAt: app.reviewedAt?.toISOString() ?? null,
    accountCreatedAt: app.accountCreatedAt?.toISOString() ?? null,
    submittedAt: app.submittedAt.toISOString(),
    updatedAt: app.updatedAt.toISOString(),
    history: (app.auditLogs ?? []).map((log) => ({
      id: log.id,
      action: log.action,
      actorName: log.actorName,
      actorRole: log.actorRole,
      note: log.note,
      changedFields: log.changedFields,
      createdAt: log.createdAt.toISOString(),
    })),
  };
}

export async function createPendingApplication(
  raw: Record<string, unknown>,
  options: {
    skipOtp?: boolean;
    requireEmergencyContact?: boolean;
    emailVerified?: boolean;
    emailVerifiedAt?: Date | null;
    phoneVerified?: boolean;
    phoneVerifiedAt?: Date | null;
    phoneVerificationJti?: string | null;
    phoneVerificationExpiresAt?: Date | null;
    extraWarnings?: string[];
  } = {}
): Promise<
  | {
      ok: true;
      status: 201;
      application: ReturnType<typeof formatApplicationStatusPayload>;
      warnings: string[];
      emailStatus: string;
    }
  | {
      ok: false;
      status: 400 | 409;
      code: string;
      message: string;
      fieldErrors: Record<string, string>;
      firstErrorField?: string;
      firstErrorStep?: RegistrationStep;
    }
> {
  const validation = validateRegistrationInput(raw, {
    requireOtp: !options.skipOtp,
    requireEmergencyContact: options.requireEmergencyContact ?? false,
    requirePassword: true,
  });

  if (!validation.valid || !validation.data) {
    return {
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      message: validation.message || "Please fix the highlighted registration fields.",
      fieldErrors: validation.fieldErrors,
      firstErrorField: validation.firstErrorField,
      firstErrorStep: validation.firstErrorStep,
    };
  }

  const input = validation.data;

  // Check duplicates against BOTH existing Student accounts and PendingApplication rows
  const [existingStudent, existingApp] = await Promise.all([
    prisma.student.findFirst({
      where: {
        OR: [
          { regNo: input.regNo },
          { rollNo: input.rollNo },
          { email: input.email },
        ],
      },
      select: { regNo: true, rollNo: true, email: true, phone: true },
    }),
    prisma.pendingApplication.findFirst({
      where: {
        OR: [
          { regNo: input.regNo },
          { rollNo: input.rollNo },
          { email: input.email },
        ],
      },
      select: {
        applicationRef: true,
        regNo: true,
        rollNo: true,
        email: true,
        phone: true,
        status: true,
        reRegistrationBlocked: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const dup = evaluateDuplicateConflict({
    input: {
      regNo: input.regNo,
      rollNo: input.rollNo,
      email: input.email,
      phone: input.phone,
    },
    existingStudent,
    existingApplication: existingApp,
  });

  if (dup.conflict) {
    return {
      ok: false,
      status: 409,
      code: dup.code || "DUPLICATE_CONFLICT",
      message: dup.message || "Duplicate registration details found.",
      fieldErrors: dup.fieldErrors,
      firstErrorField: dup.firstErrorField,
      firstErrorStep: dup.firstErrorStep,
    };
  }

  // Resolve academic semester & year from authoritative policy
  const policy = await getAcademicProgressionPolicy();
  const resolved = resolveSignupSemester(
    policy,
    input.admissionYear,
    input.admissionType,
    input.currentSemester,
    input.academicYear
  );
  if (!resolved.valid) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_BATCH",
      message: resolved.message || "Invalid admission batch or semester selection.",
      fieldErrors: { admissionYear: resolved.message || "Invalid batch selection." },
      firstErrorField: "admissionYear",
      firstErrorStep: 1,
    };
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const applicationRef = generateApplicationRef(new Date().getFullYear());

  let created;
  try {
    created = await prisma.$transaction(async (tx) => {
      // Atomically consume single-use phoneVerificationToken jti to block concurrent replay
      if (options.phoneVerified && options.phoneVerificationJti && input.phone) {
        await tx.consumedPhoneVerificationToken.create({
          data: {
            jti: options.phoneVerificationJti,
            phone: input.phone,
            expiresAt:
              options.phoneVerificationExpiresAt ?? new Date(Date.now() + 30 * 60_000),
          },
        });
      }

      const app = await tx.pendingApplication.create({
      data: {
        applicationRef,
        regNo: input.regNo,
        rollNo: input.rollNo,
        fullName: input.fullName,
        email: input.email,
        phone: input.phone,
        emailVerified: Boolean(options.emailVerified),
        emailVerifiedAt: options.emailVerified ? (options.emailVerifiedAt ?? new Date()) : null,
        phoneVerified: Boolean(input.phone && options.phoneVerified),
        phoneVerifiedAt:
          input.phone && options.phoneVerified ? (options.phoneVerifiedAt ?? new Date()) : null,
        gender: input.gender,
        passwordHash,
        department: input.department,
        branch: input.branch,
        admissionType: input.admissionType,
        admissionYear: input.admissionYear,
        currentSemester: resolved.semester,
        academicYear: resolved.academicYear,
        residenceType: input.residenceType,
        hostelName: input.hostelName,
        roomNumber: input.roomNumber,
        house: input.house,
        currentAddress: input.currentAddress,
        permanentAddress: input.permanentAddress,
        guardianName: input.guardianName,
        guardianPhone: input.guardianPhone,
        bloodGroup: input.bloodGroup,
        medicalIssues: input.medicalIssues,
        emergencyContact: input.emergencyContact,
        profileImage: input.profileImage,
        documents: input.documents as unknown as Prisma.InputJsonValue,
        status: "PENDING",
      },
    });

    await tx.verificationAuditLog.create({
      data: {
        applicationId: app.id,
        targetType: "APPLICATION",
        targetId: app.id,
        action: "SUBMITTED",
        actorId: null,
        actorName: input.fullName,
        actorRole: "APPLICANT",
        note: "Initial registration application submitted for staff verification.",
        changedFields: [],
      },
    });

      return app;
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const targetRaw = err.meta?.target;
      const targets = Array.isArray(targetRaw)
        ? targetRaw.map((t) => String(t).toLowerCase())
        : [String(targetRaw ?? "").toLowerCase()];

      if (options.phoneVerificationJti && targets.some((t) => t.includes("jti"))) {
        return {
          ok: false,
          status: 400,
          code: "PHONE_TOKEN_REUSED",
          message: "This phone verification token has already been used. Please verify your phone again.",
          fieldErrors: {
            phoneOtp: "Phone verification token already used. Please request a new WhatsApp OTP.",
          },
          firstErrorField: "phoneOtp",
          firstErrorStep: 4,
        };
      }

      if (targets.some((t) => t.includes("regno"))) {
        return {
          ok: false,
          status: 409,
          code: "DUPLICATE_PENDING",
          message: "An application with this Registration Number already exists.",
          fieldErrors: { regNo: "An application with this Registration Number already exists." },
          firstErrorField: "regNo",
          firstErrorStep: 1,
        };
      }
      if (targets.some((t) => t.includes("rollno"))) {
        return {
          ok: false,
          status: 409,
          code: "DUPLICATE_PENDING",
          message: "An application with this Roll Number already exists.",
          fieldErrors: { rollNo: "An application with this Roll Number already exists." },
          firstErrorField: "rollNo",
          firstErrorStep: 1,
        };
      }
      if (targets.some((t) => t.includes("email"))) {
        return {
          ok: false,
          status: 409,
          code: "DUPLICATE_PENDING",
          message: "An application with this Email Address already exists.",
          fieldErrors: { email: "An application with this Email Address already exists." },
          firstErrorField: "email",
          firstErrorStep: 2,
        };
      }
    }
    throw err;
  }

  // Post-commit email dispatch (never rolls back application if SMTP fails)
  const emailRes = await dispatchRegistrationEmail(
    {
      template: "APPLICATION_SUBMITTED",
      recipientEmail: created.email,
      studentName: created.fullName,
      applicationRef: created.applicationRef,
      status: created.status,
      dedupeKey: buildDedupeKey(created.applicationRef, "APPLICATION_SUBMITTED"),
    },
    { logAdapter: createPrismaEmailLogAdapter() }
  );

  return {
    ok: true,
    status: 201,
    application: formatApplicationStatusPayload(created),
    warnings: [...(dup.warnings ?? []), ...(options.extraWarnings ?? [])],
    emailStatus: emailRes.status,
  };
}

/**
 * Pure transactional & idempotent staff approval -> Student account creation.
 * Safe against concurrent or duplicate APPROVE clicks.
 */
export async function executeStaffApplicationTransition(params: {
  applicationId: string;
  action: ApplicationAction;
  actor: ServiceActor;
  note?: string;
  flaggedFields?: string[];
  verifierId?: string | null;
}): Promise<
  | {
      ok: true;
      message: string;
      application: ReturnType<typeof formatApplicationStatusPayload>;
      accountCreated: boolean;
      emailStatus?: string;
    }
  | { ok: false; status: 400 | 403 | 404 | 409; message: string }
> {
  const { applicationId, action, actor } = params;
  const note = (params.note || "").trim().slice(0, 1000);
  const flaggedFields = (params.flaggedFields || []).filter(Boolean).slice(0, 15);

  const existing = await prisma.pendingApplication.findUnique({
    where: { id: applicationId },
  });
  if (!existing) {
    return { ok: false, status: 404, message: "Application not found." };
  }

  if (!actor.isAdmin && existing.assignedVerifierId !== actor.id) {
    return {
      ok: false,
      status: 403,
      message: "Forbidden: This application is not assigned to you.",
    };
  }

  if (action === "ASSIGN_VERIFIER" || action === "RESTRICTION_CLEARED") {
    if (!actor.isAdmin) {
      return {
        ok: false,
        status: 403,
        message: "Only Webmaster or Administrator can perform this action.",
      };
    }
  }

  if (action === "REJECT" && note.length < 5) {
    return {
      ok: false,
      status: 400,
      message: "A clear rejection reason (at least 5 characters) is mandatory.",
    };
  }

  if (action === "NEEDS_CORRECTION" && note.length < 5) {
    return {
      ok: false,
      status: 400,
      message: "Please explain what needs to be corrected (at least 5 characters).",
    };
  }

  // Handle RETRY_EMAIL without modifying application status
  if (action === "RETRY_EMAIL") {
    const templateMap: Partial<Record<VerificationStatus, RegistrationEmailTemplate>> = {
      PENDING: "APPLICATION_SUBMITTED",
      UNDER_REVIEW: "APPLICATION_UNDER_REVIEW",
      NEEDS_CORRECTION: "APPLICATION_NEEDS_CORRECTION",
      APPROVED: "APPLICATION_APPROVED_ACCOUNT_CREATED",
      REJECTED: "APPLICATION_REJECTED",
      CANCELLED: "APPLICATION_CANCELLED",
    };
    const template = templateMap[existing.status];
    if (!template) {
      return { ok: false, status: 400, message: "No email template matches this status." };
    }
    const emailRes = await dispatchRegistrationEmail(
      {
        template,
        recipientEmail: existing.email,
        studentName: existing.fullName,
        applicationRef: existing.applicationRef,
        status: existing.status,
        remarks: existing.rejectionReason || existing.staffRemarks,
        dedupeKey: buildDedupeKey(existing.applicationRef, template),
      },
      { logAdapter: createPrismaEmailLogAdapter() }
    );
    return {
      ok: true,
      message:
        emailRes.status === "SENT"
          ? "Notification email resent successfully."
          : emailRes.status === "SKIPPED_DUPLICATE"
            ? "Notification email was already delivered previously."
            : `Email retry failed: ${emailRes.errorMessage || "SMTP error"}`,
      application: formatApplicationStatusPayload(existing),
      accountCreated: Boolean(existing.approvedStudentId && existing.accountCreatedAt),
      emailStatus: emailRes.status,
    };
  }

  const now = new Date();
  let emailToSend: { template: RegistrationEmailTemplate; remarks?: string | null; revision?: string } | null =
    null;
  let accountCreatedNow = false;

  const txResult = await prisma.$transaction(async (tx) => {
    if (action === "APPROVE") {
      // Idempotency guard: if Student account already created for this application, return cleanly.
      if (existing.status === "APPROVED" && existing.approvedStudentId) {
        const app = await tx.pendingApplication.findUniqueOrThrow({
          where: { id: applicationId },
          include: { auditLogs: { orderBy: { createdAt: "desc" } } },
        });
        return {
          ok: true as const,
          message: "Application was already approved and student account already exists.",
          app,
          created: false,
        };
      }

      if (existing.status === "REJECTED" || existing.status === "CANCELLED") {
        return {
          ok: false as const,
          status: 409 as const,
          message: `Cannot approve a ${existing.status.toLowerCase()} application. Clear/reopen it first.`,
        };
      }

      // Check for colliding existing Student before inserting
      const collision = await tx.student.findFirst({
        where: {
          OR: [
            { regNo: existing.regNo },
            { rollNo: existing.rollNo },
            { email: existing.email },
          ],
        },
        select: { id: true, regNo: true, rollNo: true, email: true },
      });
      if (collision) {
        return {
          ok: false as const,
          status: 409 as const,
          message: "A Student account already exists with this Reg No, Roll No, or Email.",
        };
      }

      // 1. Create active Student account strictly from verified PendingApplication data
      const student = await tx.student.create({
        data: {
          regNo: existing.regNo,
          rollNo: existing.rollNo,
          fullName: existing.fullName,
          email: existing.email,
          phone: existing.phone,
          emailVerified: existing.emailVerified,
          emailVerifiedAt: existing.emailVerifiedAt,
          phoneVerified: existing.phoneVerified,
          phoneVerifiedAt: existing.phoneVerifiedAt,
          gender: existing.gender,
          passwordHash: existing.passwordHash,
          department: existing.department,
          branch: existing.branch,
          admissionType: existing.admissionType,
          admissionYear: existing.admissionYear,
          currentSemester: existing.currentSemester,
          academicYear: existing.academicYear,
          status: "ACTIVE",
          residenceType: existing.residenceType,
          hostelName: existing.hostelName,
          roomNumber: existing.roomNumber,
          house: existing.house,
          currentAddress: existing.currentAddress,
          permanentAddress: existing.permanentAddress,
          guardianName: existing.guardianName,
          guardianPhone: existing.guardianPhone,
          bloodGroup: existing.bloodGroup,
          medicalIssues: existing.medicalIssues,
          emergencyContact: existing.emergencyContact,
          profileImage: existing.profileImage,
          verificationStatus: "APPROVED",
          verificationNote: note || null,
          verificationFlaggedFields: [],
          assignedVerifierId: existing.assignedVerifierId,
          verifiedById: actor.id,
          verifiedByName: actor.name,
          verifiedAt: now,
          verificationSubmittedAt: existing.submittedAt,
        },
        select: { id: true },
      });

      // 2. Link PendingApplication to the created Student ID
      const updated = await tx.pendingApplication.update({
        where: { id: applicationId },
        data: {
          status: "APPROVED",
          staffRemarks: note || existing.staffRemarks,
          flaggedFields: [],
          reRegistrationBlocked: false,
          reviewedById: actor.id,
          reviewedByName: actor.name,
          reviewedAt: now,
          approvedStudentId: student.id,
          accountCreatedAt: now,
        },
        include: { auditLogs: { orderBy: { createdAt: "desc" } } },
      });

      // 3. Separate audit rows distinguishing APPROVED from ACCOUNT_CREATED
      await tx.verificationAuditLog.createMany({
        data: [
          {
            applicationId: existing.id,
            targetType: "APPLICATION",
            targetId: existing.id,
            action: "APPROVED",
            actorId: actor.id,
            actorName: actor.name,
            actorRole: actor.role,
            note: note || "Application verified and approved.",
          },
          {
            applicationId: existing.id,
            targetType: "STUDENT",
            targetId: student.id,
            action: "ACCOUNT_CREATED",
            actorId: actor.id,
            actorName: actor.name,
            actorRole: actor.role,
            note: `Active Student account created from ${existing.applicationRef}.`,
            metadata: { applicationRef: existing.applicationRef, studentId: student.id },
          },
        ],
      });

      emailToSend = {
        template: "APPLICATION_APPROVED_ACCOUNT_CREATED",
        remarks: note || null,
      };
      accountCreatedNow = true;

      return {
        ok: true as const,
        message: "Application approved and active student account created.",
        app: updated,
        created: true,
      };
    }

    if (action === "START_REVIEW") {
      if (existing.status === "APPROVED" || existing.status === "REJECTED" || existing.status === "CANCELLED") {
        return {
          ok: false as const,
          status: 409 as const,
          message: `Cannot move a ${existing.status.toLowerCase()} application to Under Review.`,
        };
      }
      const updated = await tx.pendingApplication.update({
        where: { id: applicationId },
        data: {
          status: "UNDER_REVIEW",
          staffRemarks: note || existing.staffRemarks,
          reviewedById: actor.id,
          reviewedByName: actor.name,
          reviewedAt: now,
        },
        include: { auditLogs: { orderBy: { createdAt: "desc" } } },
      });
      await tx.verificationAuditLog.create({
        data: {
          applicationId: existing.id,
          targetType: "APPLICATION",
          targetId: existing.id,
          action: "UNDER_REVIEW",
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          note: note || "Application moved to Under Review.",
        },
      });
      emailToSend = { template: "APPLICATION_UNDER_REVIEW", remarks: note || null };
      return { ok: true as const, message: "Application moved to Under Review.", app: updated, created: false };
    }

    if (action === "NEEDS_CORRECTION") {
      if (existing.status === "APPROVED") {
        return {
          ok: false as const,
          status: 409 as const,
          message: "Cannot flag an already approved application for correction.",
        };
      }
      const updated = await tx.pendingApplication.update({
        where: { id: applicationId },
        data: {
          status: "NEEDS_CORRECTION",
          staffRemarks: note,
          flaggedFields,
          reviewedById: actor.id,
          reviewedByName: actor.name,
          reviewedAt: now,
        },
        include: { auditLogs: { orderBy: { createdAt: "desc" } } },
      });
      await tx.verificationAuditLog.create({
        data: {
          applicationId: existing.id,
          targetType: "APPLICATION",
          targetId: existing.id,
          action: "NEEDS_CORRECTION",
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          note,
          changedFields: flaggedFields,
        },
      });
      emailToSend = {
        template: "APPLICATION_NEEDS_CORRECTION",
        remarks: note,
        revision: String(now.getTime()),
      };
      return { ok: true as const, message: "Application flagged for correction.", app: updated, created: false };
    }

    if (action === "REJECT") {
      if (existing.status === "APPROVED" && existing.approvedStudentId) {
        return {
          ok: false as const,
          status: 409 as const,
          message: "Cannot reject an application whose Student account has already been created.",
        };
      }
      const updated = await tx.pendingApplication.update({
        where: { id: applicationId },
        data: {
          status: "REJECTED",
          rejectionReason: note,
          staffRemarks: note,
          reRegistrationBlocked: true,
          reviewedById: actor.id,
          reviewedByName: actor.name,
          reviewedAt: now,
        },
        include: { auditLogs: { orderBy: { createdAt: "desc" } } },
      });
      await tx.verificationAuditLog.create({
        data: {
          applicationId: existing.id,
          targetType: "APPLICATION",
          targetId: existing.id,
          action: "REJECTED",
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          note,
          metadata: { reRegistrationBlocked: true },
        },
      });
      emailToSend = { template: "APPLICATION_REJECTED", remarks: note };
      return {
        ok: true as const,
        message: "Application rejected. Re-registration is blocked until cleared by Webmaster.",
        app: updated,
        created: false,
      };
    }

    if (action === "CANCEL") {
      if (existing.status === "APPROVED" && existing.approvedStudentId) {
        return {
          ok: false as const,
          status: 409 as const,
          message: "Cannot cancel an application whose Student account has already been created.",
        };
      }
      const updated = await tx.pendingApplication.update({
        where: { id: applicationId },
        data: {
          status: "CANCELLED",
          staffRemarks: note || existing.staffRemarks,
          reRegistrationBlocked: false,
          reviewedById: actor.id,
          reviewedByName: actor.name,
          reviewedAt: now,
        },
        include: { auditLogs: { orderBy: { createdAt: "desc" } } },
      });
      await tx.verificationAuditLog.create({
        data: {
          applicationId: existing.id,
          targetType: "APPLICATION",
          targetId: existing.id,
          action: "CANCELLED",
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          note: note || "Application cancelled.",
        },
      });
      emailToSend = { template: "APPLICATION_CANCELLED", remarks: note || null };
      return { ok: true as const, message: "Application cancelled.", app: updated, created: false };
    }

    if (action === "RESTRICTION_CLEARED") {
      // Preserve full rejection history inside VerificationAuditLog metadata before reopening!
      const priorRejection = existing.rejectionReason;
      const updated = await tx.pendingApplication.update({
        where: { id: applicationId },
        data: {
          status: "PENDING",
          reRegistrationBlocked: false,
          staffRemarks: note || "Restriction cleared and reopened for review.",
          // Retain rejectionReason on record only if reopening didn't supply a replacement note?
          // Keep full history in VerificationAuditLog.metadata and keep staffRemarks transparent.
          reviewedById: actor.id,
          reviewedByName: actor.name,
          reviewedAt: now,
        },
        include: { auditLogs: { orderBy: { createdAt: "desc" } } },
      });
      await tx.verificationAuditLog.create({
        data: {
          applicationId: existing.id,
          targetType: "APPLICATION",
          targetId: existing.id,
          action: "RESTRICTION_CLEARED",
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          note: note || "Re-registration restriction cleared and application reopened.",
          metadata: {
            previousStatus: existing.status,
            preservedRejectionReason: priorRejection,
            preservedBlockedFlag: existing.reRegistrationBlocked,
          },
        },
      });
      return {
        ok: true as const,
        message: "Restriction cleared. Application reopened while preserving rejection history.",
        app: updated,
        created: false,
      };
    }

    // ASSIGN_VERIFIER
    const verifierId = params.verifierId?.trim() || null;
    if (verifierId) {
      const staff = await tx.staff.findUnique({
        where: { id: verifierId },
        select: { id: true, fullName: true },
      });
      if (!staff) {
        return { ok: false as const, status: 404 as const, message: "Selected verifier not found." };
      }
    }
    const updated = await tx.pendingApplication.update({
      where: { id: applicationId },
      data: { assignedVerifierId: verifierId },
      include: { auditLogs: { orderBy: { createdAt: "desc" } } },
    });
    await tx.verificationAuditLog.create({
      data: {
        applicationId: existing.id,
        targetType: "APPLICATION",
        targetId: existing.id,
        action: "ASSIGN_VERIFIER",
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        note: note || (verifierId ? `Assigned verifier ${verifierId}` : "Verifier unassigned."),
      },
    });
    return {
      ok: true as const,
      message: verifierId ? "Verifier assigned." : "Verifier unassigned.",
      app: updated,
      created: false,
    };
  });

  if (!txResult.ok) {
    return txResult;
  }

  // Post-commit email dispatch (guaranteed never to fire before Student account commits!)
  let emailStatus: string | undefined;
  if (emailToSend) {
    const emailPayload = emailToSend as {
      template: RegistrationEmailTemplate;
      remarks?: string | null;
      revision?: string;
    };
    const emailRes = await dispatchRegistrationEmail(
      {
        template: emailPayload.template,
        recipientEmail: txResult.app.email,
        studentName: txResult.app.fullName,
        applicationRef: txResult.app.applicationRef,
        status: txResult.app.status,
        remarks: emailPayload.remarks,
        dedupeKey: buildDedupeKey(
          txResult.app.applicationRef,
          emailPayload.template,
          emailPayload.revision
        ),
      },
      { logAdapter: createPrismaEmailLogAdapter() }
    );
    emailStatus = emailRes.status;
  }

  return {
    ok: true,
    message: txResult.message,
    application: formatApplicationStatusPayload(txResult.app),
    accountCreated: accountCreatedNow || Boolean(txResult.app.approvedStudentId && txResult.app.accountCreatedAt),
    emailStatus,
  };
}
