-- Additive migration for Student Registration & Verification Workflow (Phase 1-2)
-- Existing Student and Staff tables remain completely unchanged.

ALTER TYPE "VerificationStatus" ADD VALUE IF NOT EXISTS 'UNDER_REVIEW';
ALTER TYPE "VerificationStatus" ADD VALUE IF NOT EXISTS 'REJECTED';
ALTER TYPE "VerificationStatus" ADD VALUE IF NOT EXISTS 'CANCELLED';

DO $$ BEGIN
  CREATE TYPE "ApplicationAuditAction" AS ENUM (
    'SUBMITTED',
    'STUDENT_EDITED',
    'UNDER_REVIEW',
    'NEEDS_CORRECTION',
    'APPROVED',
    'ACCOUNT_CREATED',
    'REJECTED',
    'CANCELLED',
    'RESTRICTION_CLEARED',
    'ASSIGN_VERIFIER'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "EmailDeliveryStatus" AS ENUM ('SENT', 'FAILED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "PendingApplication" (
  "id"                    TEXT NOT NULL,
  "applicationRef"        TEXT NOT NULL,
  "regNo"                 TEXT NOT NULL,
  "rollNo"                TEXT NOT NULL,
  "fullName"              TEXT NOT NULL,
  "email"                 TEXT NOT NULL,
  "phone"                 TEXT,
  "gender"                "Gender" NOT NULL,
  "passwordHash"          TEXT NOT NULL,
  "department"            TEXT NOT NULL,
  "branch"                TEXT NOT NULL,
  "admissionType"         "AdmissionType" NOT NULL DEFAULT 'REGULAR',
  "admissionYear"         INTEGER NOT NULL,
  "currentSemester"       INTEGER NOT NULL DEFAULT 1,
  "academicYear"          TEXT NOT NULL,
  "residenceType"         "ResidenceType" NOT NULL DEFAULT 'DAY_SCHOLAR',
  "hostelName"            TEXT,
  "roomNumber"            TEXT,
  "currentAddress"        TEXT,
  "permanentAddress"      TEXT,
  "guardianName"          TEXT,
  "guardianPhone"         TEXT,
  "bloodGroup"            TEXT,
  "medicalIssues"         TEXT,
  "emergencyContact"      TEXT,
  "profileImage"          TEXT,
  "documents"             JSONB,
  "status"                "VerificationStatus" NOT NULL DEFAULT 'PENDING',
  "flaggedFields"         TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "staffRemarks"          TEXT,
  "rejectionReason"       TEXT,
  "reRegistrationBlocked" BOOLEAN NOT NULL DEFAULT false,
  "assignedVerifierId"    TEXT,
  "reviewedById"          TEXT,
  "reviewedByName"        TEXT,
  "reviewedAt"            TIMESTAMP(3),
  "approvedStudentId"     TEXT,
  "accountCreatedAt"      TIMESTAMP(3),
  "submittedAt"           TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt"             TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"             TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PendingApplication_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "PendingApplication_applicationRef_key"    ON "PendingApplication"("applicationRef");
CREATE UNIQUE INDEX IF NOT EXISTS "PendingApplication_regNo_key"             ON "PendingApplication"("regNo");
CREATE UNIQUE INDEX IF NOT EXISTS "PendingApplication_rollNo_key"            ON "PendingApplication"("rollNo");
CREATE UNIQUE INDEX IF NOT EXISTS "PendingApplication_email_key"             ON "PendingApplication"("email");
CREATE UNIQUE INDEX IF NOT EXISTS "PendingApplication_approvedStudentId_key" ON "PendingApplication"("approvedStudentId");
CREATE INDEX IF NOT EXISTS "PendingApplication_status_department_idx"        ON "PendingApplication"("status", "department");
CREATE INDEX IF NOT EXISTS "PendingApplication_status_assignedVerifierId_idx" ON "PendingApplication"("status", "assignedVerifierId");
CREATE INDEX IF NOT EXISTS "PendingApplication_reRegistrationBlocked_rollNo_idx" ON "PendingApplication"("reRegistrationBlocked", "rollNo");
CREATE INDEX IF NOT EXISTS "PendingApplication_reRegistrationBlocked_email_idx"  ON "PendingApplication"("reRegistrationBlocked", "email");
CREATE INDEX IF NOT EXISTS "PendingApplication_phone_idx"                    ON "PendingApplication"("phone");
CREATE INDEX IF NOT EXISTS "PendingApplication_submittedAt_idx"              ON "PendingApplication"("submittedAt");

CREATE TABLE IF NOT EXISTS "VerificationAuditLog" (
  "id"            TEXT NOT NULL,
  "applicationId" TEXT,
  "targetType"    TEXT NOT NULL DEFAULT 'APPLICATION',
  "targetId"      TEXT NOT NULL,
  "action"        "ApplicationAuditAction" NOT NULL,
  "actorId"       TEXT,
  "actorName"     TEXT,
  "actorRole"     TEXT,
  "note"          TEXT,
  "changedFields" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "metadata"      JSONB,
  "createdAt"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VerificationAuditLog_pkey" PRIMARY KEY ("id")
);

DO $$ BEGIN
  ALTER TABLE "VerificationAuditLog"
    ADD CONSTRAINT "VerificationAuditLog_applicationId_fkey"
    FOREIGN KEY ("applicationId") REFERENCES "PendingApplication"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS "VerificationAuditLog_targetType_targetId_createdAt_idx" ON "VerificationAuditLog"("targetType", "targetId", "createdAt");
CREATE INDEX IF NOT EXISTS "VerificationAuditLog_applicationId_createdAt_idx"       ON "VerificationAuditLog"("applicationId", "createdAt");

CREATE TABLE IF NOT EXISTS "EmailNotificationLog" (
  "id"             TEXT NOT NULL,
  "dedupeKey"      TEXT NOT NULL,
  "recipientEmail" TEXT NOT NULL,
  "templateType"   TEXT NOT NULL,
  "referenceId"    TEXT,
  "status"         "EmailDeliveryStatus" NOT NULL,
  "errorMessage"   TEXT,
  "attempts"       INTEGER NOT NULL DEFAULT 1,
  "sentAt"         TIMESTAMP(3),
  "createdAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"      TIMESTAMP(3) NOT NULL,
  CONSTRAINT "EmailNotificationLog_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "EmailNotificationLog_dedupeKey_key"         ON "EmailNotificationLog"("dedupeKey");
CREATE INDEX IF NOT EXISTS "EmailNotificationLog_referenceId_templateType_idx" ON "EmailNotificationLog"("referenceId", "templateType");
CREATE INDEX IF NOT EXISTS "EmailNotificationLog_status_createdAt_idx"         ON "EmailNotificationLog"("status", "createdAt");
