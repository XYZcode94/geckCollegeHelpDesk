DO $$
BEGIN
    CREATE TYPE "TimetableDay" AS ENUM (
        'MONDAY',
        'TUESDAY',
        'WEDNESDAY',
        'THURSDAY',
        'FRIDAY',
        'SATURDAY'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

CREATE TABLE IF NOT EXISTS "Timetable" (
    "id" TEXT NOT NULL,
    "sourceKey" TEXT,
    "departmentId" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "admissionBatch" TEXT,
    "semester" INTEGER NOT NULL,
    "effectiveFrom" TEXT,
    "classCoordinator" TEXT,
    "roomNo" TEXT,
    "pdfUrl" TEXT,
    "pdfName" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Timetable_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "TimetablePeriod" (
    "id" TEXT NOT NULL,
    "timetableId" TEXT NOT NULL,
    "day" "TimetableDay" NOT NULL,
    "slot" INTEGER NOT NULL,
    "time" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "faculty" TEXT NOT NULL,
    "room" TEXT NOT NULL,
    "isLab" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TimetablePeriod_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Timetable_sourceKey_key"
    ON "Timetable"("sourceKey");
CREATE INDEX IF NOT EXISTS "Timetable_public_filter_idx"
    ON "Timetable"("academicYear", "admissionBatch", "isPublished", "archivedAt");
CREATE INDEX IF NOT EXISTS "Timetable_department_filter_idx"
    ON "Timetable"("departmentId", "academicYear", "admissionBatch", "archivedAt");
CREATE UNIQUE INDEX IF NOT EXISTS "TimetablePeriod_timetableId_day_slot_key"
    ON "TimetablePeriod"("timetableId", "day", "slot");
CREATE INDEX IF NOT EXISTS "TimetablePeriod_timetableId_day_idx"
    ON "TimetablePeriod"("timetableId", "day");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'Timetable_departmentId_fkey'
          AND conrelid = '"Timetable"'::regclass
    ) THEN
        ALTER TABLE "Timetable"
        ADD CONSTRAINT "Timetable_departmentId_fkey"
        FOREIGN KEY ("departmentId") REFERENCES "Department"("id")
        ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
END
$$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'TimetablePeriod_timetableId_fkey'
          AND conrelid = '"TimetablePeriod"'::regclass
    ) THEN
        ALTER TABLE "TimetablePeriod"
        ADD CONSTRAINT "TimetablePeriod_timetableId_fkey"
        FOREIGN KEY ("timetableId") REFERENCES "Timetable"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END
$$;
