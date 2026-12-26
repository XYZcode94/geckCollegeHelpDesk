-- Account Verification Workflow for Students and Staff
-- All existing records default to 'PENDING' so everyone is re-verified cleanly.

DO $$
BEGIN
    CREATE TYPE "VerificationStatus" AS ENUM ('PENDING', 'APPROVED', 'NEEDS_CORRECTION');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "Student"
    ADD COLUMN IF NOT EXISTS "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    ADD COLUMN IF NOT EXISTS "verificationNote" TEXT,
    ADD COLUMN IF NOT EXISTS "verificationFlaggedFields" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN IF NOT EXISTS "assignedVerifierId" TEXT,
    ADD COLUMN IF NOT EXISTS "verifiedById" TEXT,
    ADD COLUMN IF NOT EXISTS "verifiedByName" TEXT,
    ADD COLUMN IF NOT EXISTS "verifiedAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "verificationSubmittedAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "Student_verificationStatus_department_idx"
    ON "Student"("verificationStatus", "department");

CREATE INDEX IF NOT EXISTS "Student_verificationStatus_assignedVerifierId_idx"
    ON "Student"("verificationStatus", "assignedVerifierId");

ALTER TABLE "Staff"
    ADD COLUMN IF NOT EXISTS "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    ADD COLUMN IF NOT EXISTS "verificationNote" TEXT,
    ADD COLUMN IF NOT EXISTS "verificationFlaggedFields" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN IF NOT EXISTS "assignedVerifierId" TEXT,
    ADD COLUMN IF NOT EXISTS "verifiedById" TEXT,
    ADD COLUMN IF NOT EXISTS "verifiedByName" TEXT,
    ADD COLUMN IF NOT EXISTS "verifiedAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "verificationSubmittedAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "Staff_verificationStatus_idx"
    ON "Staff"("verificationStatus");
