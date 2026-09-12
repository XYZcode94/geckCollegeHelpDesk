import { NextResponse } from "next/server";
import { google, drive_v3 } from "googleapis";
import prisma from "@/lib/prisma";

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

// Fallback Map: frontend IDs to Google Drive Folder IDs
const EVENT_FOLDER_MAP: Record<string, string> = {
  sportsFest2K25: "1qYuXP2IaGSyjLExK5R47Ei-QGmDp0NXP",
  freshers2K24: "1zZbCpJfw7hRMUCRckQr7UNBM6ntzsnPq",
};

// Extract Google Drive ID from raw folder strings or URLs
function extractDriveFolderId(input: string | null | undefined): string | null {
  if (!input) return null;
  const match =
    input.match(/id=([a-zA-Z0-9_-]+)/) ||
    input.match(/folders\/([a-zA-Z0-9_-]+)/) ||
    input.match(/\/d\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : input.trim();
}

// Google Drive Auth Initialization
function getDriveClient() {
  const auth = process.env.GOOGLE_CREDENTIALS_JSON
    ? new google.auth.GoogleAuth({
        credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS_JSON),
        scopes: ["https://www.googleapis.com/auth/drive.readonly"],
      })
    : new google.auth.GoogleAuth({
        keyFile: "./google-credentials.json",
        scopes: ["https://www.googleapis.com/auth/drive.readonly"],
      });

  return google.drive({ version: "v3", auth });
}

async function getAllImagesFromFolder(
  drive: drive_v3.Drive,
  folderId: string,
  folderName: string
): Promise<DriveImage[]> {
  const images: DriveImage[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const listRes: any = await drive.files.list({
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
          // Fast edge CDN endpoints (WebP + CDN cached)
          thumbnail: `https://lh3.googleusercontent.com/d/${file.id}=w600-h600`,
          full: `https://lh3.googleusercontent.com/d/${file.id}=s0`,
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
    const folderRes: any = await drive.files.list({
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
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "40", 10);

    // 1. Fetch live album metadata from Database
    let albumMeta: any = null;
    try {
      albumMeta = await prisma.galleryAlbum.findFirst({
        where: {
          id: { equals: eventId, mode: "insensitive" },
        },
      });
    } catch (dbErr) {
      console.error("Prisma Album lookup failed:", dbErr);
    }

    // 2. Resolve Drive Folder ID (Database coverUrl/folder or EVENT_FOLDER_MAP)
    let folderId = EVENT_FOLDER_MAP[eventId];
    if (!folderId && albumMeta?.coverUrl) {
      folderId = extractDriveFolderId(albumMeta.coverUrl) || "";
    }

    if (!folderId) {
      return NextResponse.json(
        {
          success: false,
          message: "No Drive folder mapped for this event ID",
          album: albumMeta,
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
      const drive = getDriveClient();
      allEventImages = await getImagesFromParentFolder(drive, folderId);
      cache.set(folderId, { timestamp: now, images: allEventImages });
    }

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
  } catch (err: any) {
    console.error("Gallery API Error:", err);
    return NextResponse.json(
      { success: false, message: err.message || "Gallery fetch failed" },
      { status: 500 }
    );
  }
}