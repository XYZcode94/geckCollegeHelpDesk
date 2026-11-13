ALTER TABLE "GalleryAlbum"
    ADD COLUMN IF NOT EXISTS "folderId" TEXT,
    ADD COLUMN IF NOT EXISTS "isPublished" BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN IF NOT EXISTS "archivedAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "sortOrder" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "GalleryAlbum"
    ALTER COLUMN "coverUrl" DROP NOT NULL;

CREATE INDEX IF NOT EXISTS "GalleryAlbum_isPublished_archivedAt_sortOrder_idx"
    ON "GalleryAlbum"("isPublished", "archivedAt", "sortOrder");
