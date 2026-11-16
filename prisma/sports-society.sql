CREATE TABLE IF NOT EXISTS "SportsSocietyPage" (
  "id" TEXT NOT NULL DEFAULT 'default',
  "eyebrow" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "championshipCupLabel" TEXT NOT NULL,
  "houseSectionTitle" TEXT NOT NULL,
  "houseCountLabel" TEXT NOT NULL,
  "historyTitle" TEXT NOT NULL,
  "sportsSectionTitle" TEXT NOT NULL,
  "varsitySectionTitle" TEXT NOT NULL,
  "varsityDescription" TEXT NOT NULL,
  "varsityRosterLabel" TEXT NOT NULL,
  "varsityTeamBadgeLabel" TEXT NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SportsSocietyPage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "SportsSocietyHouse" (
  "id" TEXT NOT NULL,
  "pageId" TEXT NOT NULL DEFAULT 'default',
  "name" TEXT NOT NULL,
  "colorName" TEXT NOT NULL,
  "motto" TEXT NOT NULL,
  "rosterPdfUrl" TEXT,
  "galleryRedirectUrl" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "SportsSocietyHouse_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "SportsSocietyChampionship" (
  "id" TEXT NOT NULL,
  "houseId" TEXT NOT NULL,
  "year" TEXT NOT NULL,
  "titles" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "points" INTEGER NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "SportsSocietyChampionship_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "SportsSocietySport" (
  "id" TEXT NOT NULL,
  "pageId" TEXT NOT NULL DEFAULT 'default',
  "name" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "SportsSocietySport_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "SportsSocietyTeam" (
  "id" TEXT NOT NULL,
  "pageId" TEXT NOT NULL DEFAULT 'default',
  "sport" TEXT NOT NULL,
  "captain" TEXT NOT NULL,
  "coach" TEXT NOT NULL,
  "achievements" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "SportsSocietyTeam_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "SportsSocietyChampionship_houseId_year_key"
  ON "SportsSocietyChampionship"("houseId", "year");
CREATE UNIQUE INDEX IF NOT EXISTS "SportsSocietySport_pageId_name_key"
  ON "SportsSocietySport"("pageId", "name");
CREATE INDEX IF NOT EXISTS "SportsSocietyHouse_pageId_sortOrder_idx"
  ON "SportsSocietyHouse"("pageId", "sortOrder");
CREATE INDEX IF NOT EXISTS "SportsSocietyChampionship_houseId_sortOrder_idx"
  ON "SportsSocietyChampionship"("houseId", "sortOrder");
CREATE INDEX IF NOT EXISTS "SportsSocietySport_pageId_sortOrder_idx"
  ON "SportsSocietySport"("pageId", "sortOrder");
CREATE INDEX IF NOT EXISTS "SportsSocietyTeam_pageId_sortOrder_idx"
  ON "SportsSocietyTeam"("pageId", "sortOrder");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'SportsSocietyHouse_pageId_fkey') THEN
    ALTER TABLE "SportsSocietyHouse"
      ADD CONSTRAINT "SportsSocietyHouse_pageId_fkey"
      FOREIGN KEY ("pageId") REFERENCES "SportsSocietyPage"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'SportsSocietyChampionship_houseId_fkey') THEN
    ALTER TABLE "SportsSocietyChampionship"
      ADD CONSTRAINT "SportsSocietyChampionship_houseId_fkey"
      FOREIGN KEY ("houseId") REFERENCES "SportsSocietyHouse"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'SportsSocietySport_pageId_fkey') THEN
    ALTER TABLE "SportsSocietySport"
      ADD CONSTRAINT "SportsSocietySport_pageId_fkey"
      FOREIGN KEY ("pageId") REFERENCES "SportsSocietyPage"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'SportsSocietyTeam_pageId_fkey') THEN
    ALTER TABLE "SportsSocietyTeam"
      ADD CONSTRAINT "SportsSocietyTeam_pageId_fkey"
      FOREIGN KEY ("pageId") REFERENCES "SportsSocietyPage"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
