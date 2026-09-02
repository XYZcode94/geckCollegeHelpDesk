import { NextResponse } from "next/server";
import { google } from "googleapis";

// In-memory cache (persists during the serverless container's lifespan)
const cache = new Map<string, any>();

// Map your frontend IDs to Google Drive Folder IDs
const EVENT_FOLDER_MAP: Record<string, string> = {
  sportsFest2K25: "1qYuXP2IaGSyjLExK5R47Ei-QGmDp0NXP", // Replace with actual ID
  freshers2K24: "1zZbCpJfw7hRMUCRckQr7UNBM6ntzsnPq",   // Replace with actual ID
};

// Initialize Google Drive Auth
const auth = new google.auth.GoogleAuth({
  keyFile: process.env.GOOGLE_CREDENTIALS_PATH || "./google-credentials.json",
  scopes: ["https://www.googleapis.com/auth/drive.readonly"],
});

const drive = google.drive({ version: "v3", auth });

async function getAllImagesFromFolder(folderId: string, folderName: string) {
  let images = [];
  let pageToken = null;

  do {
    const res = await drive.files.list({
      q: `'${folderId}' in parents and mimeType contains 'image/'`,
      fields: "nextPageToken, files(id, name, thumbnailLink)",
      pageSize: 100,
      pageToken: pageToken || undefined,
    });

    if (res.data.files) {
      images.push(
        ...res.data.files.map((file) => ({
          id: file.id,
          name: file.name,
          folderName,
          thumbnail: file.thumbnailLink ? file.thumbnailLink.replace("=s220", "=s400") : null,
          // FIXED: Correct Google Drive image hotlink format
          full: `https://drive.google.com/uc?export=view&id=${file.id}`, 
        }))
      );
    }
    pageToken = res.data.nextPageToken;
  } while (pageToken);

  return images;
}

async function getImagesFromParentFolder(parentFolderId: string) {
  let allImages = [];

  // 1. Images directly inside parent
  const parentImages = await getAllImagesFromFolder(parentFolderId, "parent");
  allImages.push(...parentImages);

  // 2. Get subfolders
  let subFolders = [];
  let pageToken = null;

  do {
    const res = await drive.files.list({
      q: `'${parentFolderId}' in parents and mimeType = 'application/vnd.google-apps.folder'`,
      fields: "nextPageToken, files(id, name)",
      pageSize: 100,
      pageToken: pageToken || undefined,
    });

    if (res.data.files) {
      subFolders.push(...res.data.files);
    }
    pageToken = res.data.nextPageToken;
  } while (pageToken);

  // 3. Images from subfolders
  const subFolderImages = await Promise.all(
    subFolders.map((folder) => getAllImagesFromFolder(folder.id!, folder.name!))
  );

  allImages.push(...subFolderImages.flat());
  return allImages;
}

// Next.js GET Handler (Replaces Express router.get)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    const folderId = EVENT_FOLDER_MAP[eventId];
    if (!folderId) {
      return NextResponse.json({ success: false, message: "Invalid event ID" }, { status: 404 });
    }

    // Check Cache
    if (!cache.has(eventId)) {
      console.log("Fetching from Google Drive:", eventId);
      const fetchedImages = await getImagesFromParentFolder(folderId);
      cache.set(eventId, fetchedImages);
      
      // Auto-clear cache after 1 hour (3600000 ms) to stay fresh
      setTimeout(() => cache.delete(eventId), 3600000); 
    }

    const allEventImages = cache.get(eventId);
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
    return NextResponse.json({ success: false, message: "Gallery fetch failed" }, { status: 500 });
  }
}