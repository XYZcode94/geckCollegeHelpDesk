import { NextResponse } from "next/server";
import { drive_v3 } from "googleapis";
import prisma from "@/lib/prisma";
import { cacheGalleryPhotoIds, getGalleryDriveClient } from "@/lib/gallery-drive";
import { galleryAlbums } from "@/data/galleryData";

export const dynamic = "force-dynamic";

interface DriveImage {
  id: string;
  name: string;
  folderName: string;
  thumbnail: string;
  full: string;
}

// In-memory cache for fetched folder structures
const cache = new Map<string, { timestamp: number; images: DriveImage[] }>();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

const LEGACY_FOLDER_IDS = new Map(galleryAlbums.map(({ id, folderId }) => [id, folderId]));

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Gallery fetch failed.";
}

async function getAllImagesFromFolder(
  drive: drive_v3.Drive,
  folderId: string,
  folderName: string
): Promise<DriveImage[]> {
  const images: DriveImage[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const listRes: { data: drive_v3.Schema$FileList } = await drive.files.list({
      q: `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`,
      fields: "nextPageToken, files(id, name)",
      pageSize: 100,
      pageToken: pageToken || undefined,
    });

    const fileList: drive_v3.Schema$File[] = listRes.data.files || [];

    for (const file of fileList) {
      if (file.id && file.name) {
        images.push({
          id: file.id,
          name: file.name,
          folderName,
          thumbnail: `/api/gallery/photo/${encodeURIComponent(file.id)}?variant=thumbnail`,
          full: `/api/gallery/photo/${encodeURIComponent(file.id)}?variant=full`,
        });
      }
    }

    pageToken = listRes.data.nextPageToken || undefined;
  } while (pageToken);

  return images;
}

async function getImagesFromParentFolder(
  drive: drive_v3.Drive,
  parentFolderId: string
): Promise<DriveImage[]> {
  const allImages: DriveImage[] = [];

  // 1. Direct children inside parent
  const parentImages = await getAllImagesFromFolder(drive, parentFolderId, "parent");
  allImages.push(...parentImages);

  // 2. Discover Subfolders
  const subFolders: drive_v3.Schema$File[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const folderRes: { data: drive_v3.Schema$FileList } = await drive.files.list({
      q: `'${parentFolderId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
      fields: "nextPageToken, files(id, name)",
      pageSize: 100,
      pageToken: pageToken || undefined,
    });

    if (folderRes.data.files) {
      subFolders.push(...folderRes.data.files);
    }
    pageToken = folderRes.data.nextPageToken || undefined;
  } while (pageToken);

  // 3. Parallel fetch across all subfolders
  const subFolderImages = await Promise.all(
    subFolders
      .filter((f): f is drive_v3.Schema$File & { id: string; name: string } =>
        Boolean(f.id && f.name)
      )
      .map((folder) => getAllImagesFromFolder(drive, folder.id, folder.name))
  );

  allImages.push(...subFolderImages.flat());
  return allImages;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "40", 10) || 40));

    let albumMeta: Awaited<ReturnType<typeof prisma.galleryAlbum.findFirst>> = null;
    try {
      albumMeta = await prisma.galleryAlbum.findFirst({
        where: {
          id: { equals: eventId, mode: "insensitive" },
        },
      });
    } catch (dbErr) {
      console.error("Prisma Album lookup failed:", dbErr);
    }

    if (albumMeta && (!albumMeta.isPublished || albumMeta.archivedAt)) {
      return NextResponse.json({ success: false, message: "This gallery album is not available." }, { status: 404 });
    }
    if (!albumMeta && !LEGACY_FOLDER_IDS.has(eventId)) {
      return NextResponse.json({ success: false, message: "Gallery album not found." }, { status: 404 });
    }

    const folderId = albumMeta ? albumMeta.folderId : LEGACY_FOLDER_IDS.get(eventId);

    if (!folderId) {
      return NextResponse.json(
        {
          success: false,
          message: "No Google Drive folder is configured for this gallery album.",
        },
        { status: 404 }
      );
    }

    // 3. Cache Validation
    const now = Date.now();
    const cachedData = cache.get(folderId);

    let allEventImages: DriveImage[] = [];

    if (cachedData && now - cachedData.timestamp < CACHE_TTL_MS) {
      allEventImages = cachedData.images;
    } else {
      const drive = getGalleryDriveClient();
      allEventImages = await getImagesFromParentFolder(drive, folderId);
      cache.set(folderId, { timestamp: now, images: allEventImages });
    }
    cacheGalleryPhotoIds(folderId, allEventImages.map(({ id }) => id));

    // 4. Pagination Slicing
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedImages = allEventImages.slice(start, end);

    return NextResponse.json({
      success: true,
      album: albumMeta
        ? {
            id: albumMeta.id,
            title: albumMeta.title,
            category: albumMeta.category,
            description: albumMeta.description,
            date: albumMeta.date,
          }
        : null,
      page,
      limit,
      total: allEventImages.length,
      hasMore: end < allEventImages.length,
      images: paginatedImages,
    });
  } catch (err: unknown) {
    console.error("Gallery API Error:", err);
    return NextResponse.json(
      { success: false, message: getErrorMessage(err) },
      { status: 500 }
    );
  }
}