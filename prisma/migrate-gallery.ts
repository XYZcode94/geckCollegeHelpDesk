import "dotenv/config";
import { Prisma, PrismaClient } from "@prisma/client";
import { galleryAlbums } from "../src/data/galleryData";

const prisma = new PrismaClient();
const KNOWN_BROKEN_COVERS: Record<string, string> = {
  freshers2K24: "https://drive.google.com/uc?export=view&id=18UBBktdosSWHAVJixm4qqjSz4VfTHxep",
  sportsFest2K25: "https://drive.google.com/uc?export=view&id=1tDv2a3UXb33SRIS01wawsECed3mzXgqc",
};

async function main() {
  let created = 0;
  let folderMappingsUpdated = 0;
  let brokenCoversCleared = 0;
  let staleFolderMappingsCleared = 0;

  for (const [sortOrder, album] of galleryAlbums.entries()) {
    const inserted = await prisma.$executeRaw`
      INSERT INTO "GalleryAlbum"
        ("id", "title", "category", "coverUrl", "folderId", "date", "description", "isPublished", "sortOrder")
      VALUES
        (${album.id}, ${album.title}, ${album.category}, NULL, ${album.folderId}, ${album.date}, ${album.description}, true, ${sortOrder})
      ON CONFLICT ("id") DO NOTHING
    `;
    created += inserted;

    if (album.folderId) {
      const mapped = await prisma.$executeRaw`
        UPDATE "GalleryAlbum"
        SET "folderId" = ${album.folderId}
        WHERE "id" = ${album.id} AND "folderId" IS NULL
      `;
      folderMappingsUpdated += mapped;
    } else {
      const cleared = await prisma.$executeRaw`
        UPDATE "GalleryAlbum"
        SET "folderId" = NULL
        WHERE "id" = ${album.id} AND "folderId" = '1zZbCpJfw7hRMUCRckQr7UNBM6ntzsnPq'
      `;
      staleFolderMappingsCleared += cleared;
    }

    const knownBrokenCover = KNOWN_BROKEN_COVERS[album.id];
    if (knownBrokenCover) {
      const cleared = await prisma.$executeRaw`
        UPDATE "GalleryAlbum"
        SET "coverUrl" = NULL
        WHERE "id" = ${album.id} AND "coverUrl" = ${knownBrokenCover}
      `;
      brokenCoversCleared += cleared;
    }
  }

  const imported = await prisma.$queryRaw<Array<{
    id: string;
    folderId: string | null;
    isPublished: boolean;
  }>>`
    SELECT "id", "folderId", "isPublished"
    FROM "GalleryAlbum"
    WHERE "id" IN (${Prisma.join(galleryAlbums.map(({ id }) => id))})
  `;
  const byId = new Map(imported.map((album) => [album.id, album]));
  const invalid = galleryAlbums.filter(({ id }) => {
    const record = byId.get(id);
    return !record || record.folderId !== galleryAlbums.find((source) => source.id === id)?.folderId || !record.isPublished;
  });

  if (invalid.length > 0) {
    throw new Error(`Gallery migration verification failed for: ${invalid.map(({ id }) => id).join(", ")}`);
  }

  console.log(
    `Gallery migration verified: ${created} albums imported; ${folderMappingsUpdated} folder mappings added; ${staleFolderMappingsCleared} stale folder mappings and ${brokenCoversCleared} known broken cover URLs cleared.`
  );
}

main()
  .catch((error: unknown) => {
    console.error("Gallery migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
