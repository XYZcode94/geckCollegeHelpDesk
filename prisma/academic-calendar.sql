CREATE TABLE IF NOT EXISTS "AcademicCalendar" (
    "id" TEXT NOT NULL,
    "sourceKey" TEXT,
    "calendarYear" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "sourceLabel" TEXT,
    "pdfUrl" TEXT,
    "pdfName" TEXT,
    "pdfVerified" BOOLEAN NOT NULL DEFAULT false,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicCalendar_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "AcademicCalendarEvent" (
    "id" TEXT NOT NULL,
    "calendarId" TEXT NOT NULL,
    "dateLabel" TEXT NOT NULL,
    "nameHindi" TEXT NOT NULL,
    "nameEnglish" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "isVacation" BOOLEAN NOT NULL DEFAULT false,
    "category" TEXT,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "featuredOrder" INTEGER,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "AcademicCalendarEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "AcademicCalendar_sourceKey_key"
    ON "AcademicCalendar"("sourceKey");
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicCalendar_calendarYear_key"
    ON "AcademicCalendar"("calendarYear");
CREATE INDEX IF NOT EXISTS "AcademicCalendar_public_filter_idx"
    ON "AcademicCalendar"("calendarYear", "isPublished", "archivedAt");
CREATE INDEX IF NOT EXISTS "AcademicCalendarEvent_calendarId_sortOrder_idx"
    ON "AcademicCalendarEvent"("calendarId", "sortOrder");
CREATE INDEX IF NOT EXISTS "AcademicCalendarEvent_calendarId_isFeatured_featuredOrder_idx"
    ON "AcademicCalendarEvent"("calendarId", "isFeatured", "featuredOrder");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'AcademicCalendarEvent_calendarId_fkey'
          AND conrelid = '"AcademicCalendarEvent"'::regclass
    ) THEN
        ALTER TABLE "AcademicCalendarEvent"
        ADD CONSTRAINT "AcademicCalendarEvent_calendarId_fkey"
        FOREIGN KEY ("calendarId") REFERENCES "AcademicCalendar"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END
$$;
