-- Additive, nullable House Selection field for inter-college competitions.
-- Existing Student and PendingApplication rows remain valid with house = NULL.
ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "house" TEXT;
ALTER TABLE "PendingApplication" ADD COLUMN IF NOT EXISTS "house" TEXT;
