import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { formatApplicationStatusPayload } from "@/lib/applicationService";
import {
  evaluateDuplicateConflict,
  validateRegistrationInput,
} from "@/lib/studentRegistration";
import { normalizePhoneNumber } from "@/lib/whatsappOtp";

export const dynamic = "force-dynamic";

const EDITABLE_FIELDS = [
  "fullName",
  "regNo",
  "rollNo",
  "phone",
  "gender",
  "department",
  "branch",
  "admissionType",
  "admissionYear",
  "currentSemester",
  "residenceType",
  "hostelName",
  "roomNumber",
  "house",
  "currentAddress",
  "permanentAddress",
  "guardianName",
  "guardianPhone",
  "bloodGroup",
  "medicalIssues",
  "emergencyContact",
  "profileImage",
] as const;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ ref: string }> }
) {
  try {
    const ipLimit = await enforceRateLimit("loginIp", getClientIp(request));
    if (!ipLimit.success) {
      return rateLimitResponse(ipLimit, "Too many update attempts. Please try again later.");
    }

    const { ref } = await params;
    const applicationRef = decodeURIComponent(ref || "").trim().toUpperCase();
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, code: "BAD_REQUEST", message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!applicationRef || !email || !password) {
      return NextResponse.json(
        {
          success: false,
          code: "UNAUTHORIZED",
          message: "Application Reference ID, email, and password are required to edit.",
        },
        { status: 401 }
      );
    }

    const existing = await prisma.pendingApplication.findFirst({
      where: { applicationRef, email },
    });
    if (!existing) {
      return NextResponse.json(
        { success: false, code: "NOT_FOUND", message: "Application not found." },
        { status: 404 }
      );
    }

    const passwordValid = await bcrypt.compare(password, existing.passwordHash);
    if (!passwordValid) {
      return NextResponse.json(
        { success: false, code: "INVALID_CREDENTIALS", message: "Incorrect password." },
        { status: 401 }
      );
    }

    if (existing.status !== "PENDING" && existing.status !== "NEEDS_CORRECTION") {
      return NextResponse.json(
        {
          success: false,
          code: "EDIT_LOCKED",
          message: `Applications with status ${existing.status.replace(/_/g, " ")} cannot be edited.`,
        },
        { status: 403 }
      );
    }

    const merged = {
      ...existing,
      ...body,
      email: existing.email,
      password: "ValidPlaceholderPassword1!",
      otp: "000000",
    };

    const validation = validateRegistrationInput(merged as Record<string, unknown>, {
      requireOtp: false,
      requirePassword: false,
      requireEmergencyContact: false,
    });
    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: validation.message || "Please fix the highlighted fields.",
          fieldErrors: validation.fieldErrors,
          firstErrorField: validation.firstErrorField,
          firstErrorStep: validation.firstErrorStep,
        },
        { status: 400 }
      );
    }

    const next = validation.data;

    const [otherStudent, otherApp] = await Promise.all([
      prisma.student.findFirst({
        where: {
          OR: [{ regNo: next.regNo }, { rollNo: next.rollNo }],
        },
        select: { regNo: true, rollNo: true, email: true, phone: true },
      }),
      prisma.pendingApplication.findFirst({
        where: {
          id: { not: existing.id },
          OR: [{ regNo: next.regNo }, { rollNo: next.rollNo }],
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
      }),
    ]);

    const dup = evaluateDuplicateConflict({
      input: { regNo: next.regNo, rollNo: next.rollNo, email: next.email, phone: next.phone },
      existingStudent: otherStudent,
      existingApplication: otherApp,
    });
    if (dup.conflict) {
      return NextResponse.json(
        {
          success: false,
          code: dup.code,
          message: dup.message,
          fieldErrors: dup.fieldErrors,
          firstErrorField: dup.firstErrorField,
          firstErrorStep: dup.firstErrorStep,
        },
        { status: 409 }
      );
    }

    const changedFields: string[] = [];
    for (const key of EDITABLE_FIELDS) {
      const prevVal = String((existing as Record<string, unknown>)[key] ?? "");
      const nextVal = String((next as unknown as Record<string, unknown>)[key] ?? "");
      if (prevVal !== nextVal) changedFields.push(key);
    }

    const prevPhoneNorm = existing.phone ? normalizePhoneNumber(existing.phone) : null;
    const nextPhoneNorm = next.phone ? normalizePhoneNumber(next.phone) : null;
    const phoneChanged =
      (prevPhoneNorm?.valid ? prevPhoneNorm.digits : existing.phone ?? null) !==
      (nextPhoneNorm?.valid ? nextPhoneNorm.digits : next.phone ?? null);

    const updated = await prisma.$transaction(async (tx) => {
      const app = await tx.pendingApplication.update({
        where: { id: existing.id },
        data: {
          fullName: next.fullName,
          regNo: next.regNo,
          rollNo: next.rollNo,
          phone: next.phone,
          ...(phoneChanged && { phoneVerified: false, phoneVerifiedAt: null }),
          gender: next.gender,
          department: next.department,
          branch: next.branch,
          admissionType: next.admissionType,
          admissionYear: next.admissionYear,
          currentSemester: next.currentSemester ?? existing.currentSemester,
          residenceType: next.residenceType,
          hostelName: next.hostelName,
          roomNumber: next.roomNumber,
          house: next.house,
          currentAddress: next.currentAddress,
          permanentAddress: next.permanentAddress,
          guardianName: next.guardianName,
          guardianPhone: next.guardianPhone,
          bloodGroup: next.bloodGroup,
          medicalIssues: next.medicalIssues,
          emergencyContact: next.emergencyContact,
          profileImage: next.profileImage,
          documents: next.documents as unknown as Prisma.InputJsonValue,
          status: "PENDING",
          flaggedFields: [],
        },
        include: {
          auditLogs: { orderBy: { createdAt: "desc" }, take: 25 },
        },
      });

      await tx.verificationAuditLog.create({
        data: {
          applicationId: existing.id,
          targetType: "APPLICATION",
          targetId: existing.id,
          action: "STUDENT_EDITED",
          actorId: null,
          actorName: next.fullName,
          actorRole: "APPLICANT",
          note:
            changedFields.length > 0
              ? `Applicant updated: ${changedFields.join(", ")}.`
              : "Applicant resubmitted application details.",
          changedFields,
        },
      });

      return app;
    });

    return NextResponse.json({
      success: true,
      message: "Application updated and queued for staff review.",
      application: formatApplicationStatusPayload(updated),
      changedFields,
    });
  } catch (error) {
    console.error("Student Application PATCH Error:", error);
    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_ERROR",
        message: "Unable to update application right now.",
      },
      { status: 500 }
    );
  }
}
