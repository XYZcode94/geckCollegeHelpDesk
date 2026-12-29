-- Additive, nullable pincode column for Student mailing address.
-- Existing Student rows remain valid with pincode = NULL.
ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "pincode" TEXT;
