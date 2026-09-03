import { NextResponse } from "next/server";
import { google, drive_v3 } from "googleapis";

interface DriveImage {
  id: string;
  name: string;
  folderName: string;
  thumbnail: string | null;
  full: string;
}

// In-memory cache
const cache = new Map<string, DriveImage[]>();

// Map frontend IDs to Google Drive Folder IDs
const EVENT_FOLDER_MAP: Record<string, string> = {
  sportsFest2K25: "1qYuXP2IaGSyjLExK5R47Ei-QGmDp0NXP",
  freshers2K24: "1zZbCpJfw7hRMUCRckQr7UNBM6ntzsnPq",
};

// Initialize Google Drive Auth
const auth = process.env.GOOGLE_CREDENTIALS_JSON
  ? new google.auth.GoogleAuth({
      credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS_JSON),
      scopes: ["https://www.googleapis.com/auth/drive.readonly"],
    })
  : new google.auth.GoogleAuth({
      keyFile: "./google-credentials.json",
      scopes: ["https://www.googleapis.com/auth/drive.readonly"],
    });

const drive = google.drive({ version: "v3", auth });

async function getAllImagesFromFolder(
  folderId: string,
  folderName: string
): Promise<DriveImage[]> {
  const images: DriveImage[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const listRes: any = await drive.files.list({
      q: `'${folderId}' in parents and mimeType contains 'image/'`,
      fields: "nextPageToken, files(id, name, thumbnailLink)",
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
          thumbnail: file.thumbnailLink
            ? file.thumbnailLink.replace("=s220", "=s400")
            : null,
          full: `https://drive.google.com/uc?export=view&id=${file.id}`,
        });
      }
    }

    pageToken = listRes.data.nextPageToken || undefined;
  } while (pageToken);

  return images;
}

async function getImagesFromParentFolder(parentFolderId: string): Promise<DriveImage[]> {
  const allImages: DriveImage[] = [];

  // 1. Images directly inside parent
  const parentImages = await getAllImagesFromFolder(parentFolderId, "parent");
  allImages.push(...parentImages);

  // 2. Get subfolders
  const subFolders: drive_v3.Schema$File[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const folderRes: any = await drive.files.list({
      q: `'${parentFolderId}' in parents and mimeType = 'application/vnd.google-apps.folder'`,
      fields: "nextPageToken, files(id, name)",
      pageSize: 100,
      pageToken: pageToken || undefined,
    });

    if (folderRes.data.files) {
      subFolders.push(...folderRes.data.files);
    }
    pageToken = folderRes.data.nextPageToken || undefined;
  } while (pageToken);

  // 3. Images from subfolders
  const subFolderImages = await Promise.all(
    subFolders
      .filter((folder): folder is drive_v3.Schema$File & { id: string; name: string } =>
        Boolean(folder.id && folder.name)
      )
      .map((folder) => getAllImagesFromFolder(folder.id, folder.name))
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
    const limit = parseInt(searchParams.get("limit") || "50", 10);

    const folderId = EVENT_FOLDER_MAP[eventId];
    if (!folderId) {
      return NextResponse.json(
        { success: false, message: "Invalid event ID" },
        { status: 404 }
      );
    }

    // Check Cache
    if (!cache.has(eventId)) {
      console.log("Fetching from Google Drive:", eventId);
      const fetchedImages = await getImagesFromParentFolder(folderId);
      cache.set(eventId, fetchedImages);

      // Auto-clear cache after 1 hour (3,600,000 ms)
      setTimeout(() => cache.delete(eventId), 3600000);
    }

    const allEventImages = cache.get(eventId) || [];
    const start = (page - 1) * limit;
    const end = start + limit;

    return NextResponse.json({
      success: true,
      page,
      limit,
      total: allEventImages.length,
      hasMore: end < allEventImages.length,
      images: allEventImages.slice(start, end),
    });
  } catch (err) {
    console.error("Gallery Error:", err);
    return NextResponse.json(
      { success: false, message: "Gallery fetch failed" },
      { status: 500 }
    );
  }
}