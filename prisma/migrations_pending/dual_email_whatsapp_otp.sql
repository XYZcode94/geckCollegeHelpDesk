-- Additive migration for Dual Email & WhatsApp Phone OTP Verification.
-- Safe: preserves all existing Student and PendingApplication records.
-- Existing records remain emailVerified = false and phoneVerified = false (never auto-verified).

ALTER TABLE "PendingApplication"
  ADD COLUMN IF NOT EXISTS "emailVerified" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "emailVerifiedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "phoneVerified" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "phoneVerifiedAt" TIMESTAMP(3);

ALTER TABLE "Student"
  ADD COLUMN IF NOT EXISTS "emailVerified" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "emailVerifiedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "phoneVerified" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "phoneVerifiedAt" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "PhoneChangeRequest" (
  "id" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "newPhone" TEXT NOT NULL,
  "otpHash" TEXT NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "PhoneChangeRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "PhoneChangeRequest_studentId_key"
  ON "PhoneChangeRequest"("studentId");

CREATE INDEX IF NOT EXISTS "PhoneChangeRequest_expiresAt_idx"
  ON "PhoneChangeRequest"("expiresAt");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'PhoneChangeRequest_studentId_fkey'
      AND conrelid = '"PhoneChangeRequest"'::regclass
  ) THEN
    ALTER TABLE "PhoneChangeRequest"
      ADD CONSTRAINT "PhoneChangeRequest_studentId_fkey"
      FOREIGN KEY ("studentId") REFERENCES "Student"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "ConsumedPhoneVerificationToken" (
  "jti" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "consumedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ConsumedPhoneVerificationToken_pkey" PRIMARY KEY ("jti")
);

CREATE INDEX IF NOT EXISTS "ConsumedPhoneVerificationToken_expiresAt_idx"
  ON "ConsumedPhoneVerificationToken"("expiresAt");
