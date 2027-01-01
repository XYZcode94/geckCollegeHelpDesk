-- Additive, idempotent migration for the unique website visitor counter.
-- Safe to run multiple times. Does NOT modify, drop, or truncate any existing tables
-- or legacy SiteAnalytics records ("global_tracker", "android_app_downloads").

CREATE TABLE IF NOT EXISTS "SiteVisitor" (
    "id" TEXT NOT NULL,
    "visitorIdHash" TEXT NOT NULL,
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteVisitor_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "SiteVisitor_visitorIdHash_key"
    ON "SiteVisitor"("visitorIdHash");

CREATE INDEX IF NOT EXISTS "SiteVisitor_firstSeenAt_idx"
    ON "SiteVisitor"("firstSeenAt");

CREATE TABLE IF NOT EXISTS "SiteDailyVisitor" (
    "id" TEXT NOT NULL,
    "visitorIdHash" TEXT NOT NULL,
    "visitDate" VARCHAR(10) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteDailyVisitor_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "SiteDailyVisitor_visitorIdHash_visitDate_key"
    ON "SiteDailyVisitor"("visitorIdHash", "visitDate");

CREATE INDEX IF NOT EXISTS "SiteDailyVisitor_visitDate_idx"
    ON "SiteDailyVisitor"("visitDate");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'SiteDailyVisitor_visitorIdHash_fkey'
    ) THEN
        ALTER TABLE "SiteDailyVisitor"
            ADD CONSTRAINT "SiteDailyVisitor_visitorIdHash_fkey"
            FOREIGN KEY ("visitorIdHash")
            REFERENCES "SiteVisitor"("visitorIdHash")
            ON DELETE CASCADE
            ON UPDATE CASCADE;
    END IF;
END $$;
