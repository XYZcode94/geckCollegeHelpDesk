import { drive_v3, google } from "googleapis";

const galleryPhotoIdCache = new Map<string, { expiresAt: number; photoIds: Set<string> }>();
const galleryPhotoIdLoads = new Map<string, Promise<Set<string>>>();
const GALLERY_PHOTO_CACHE_TTL_MS = 60 * 60 * 1000;

export function getGalleryDriveAuth() {
  return process.env.GOOGLE_CREDENTIALS_JSON
    ? new google.auth.GoogleAuth({
        credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS_JSON),
        scopes: ["https://www.googleapis.com/auth/drive.readonly"],
      })
    : new google.auth.GoogleAuth({
        keyFile: "./google-credentials.json",
        scopes: ["https://www.googleapis.com/auth/drive.readonly"],
      });
}

export function getGalleryDriveClient() {
  return google.drive({ version: "v3", auth: getGalleryDriveAuth() });
}

export function cacheGalleryPhotoIds(albumFolderId: string, photoIds: Iterable<string>) {
  galleryPhotoIdCache.set(albumFolderId, {
    expiresAt: Date.now() + GALLERY_PHOTO_CACHE_TTL_MS,
    photoIds: new Set(photoIds),
  });
}

export async function getGalleryPhotoIds(
  drive: drive_v3.Drive,
  albumFolderId: string
): Promise<Set<string>> {
  const cached = galleryPhotoIdCache.get(albumFolderId);
  if (cached && cached.expiresAt > Date.now()) return cached.photoIds;

  const pendingLoad = galleryPhotoIdLoads.get(albumFolderId);
  if (pendingLoad) return pendingLoad;

  const load = (async () => {
    const photoIds = new Set<string>();
    const folderIds = [albumFolderId];
    let pageToken: string | undefined;

    do {
      const folders = await drive.files.list({
        q: `'${albumFolderId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
        fields: "nextPageToken,files(id)",
        pageSize: 100,
        pageToken,
      });
      for (const folder of folders.data.files || []) {
        if (folder.id) folderIds.push(folder.id);
      }
      pageToken = folders.data.nextPageToken || undefined;
    } while (pageToken);

    for (const folderId of folderIds) {
      pageToken = undefined;
      do {
        const filePage: { data: drive_v3.Schema$FileList } = await drive.files.list({
          q: `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`,
          fields: "nextPageToken,files(id)",
          pageSize: 100,
          pageToken,
        });
        for (const file of filePage.data.files || []) {
          if (file.id) photoIds.add(file.id);
        }
        pageToken = filePage.data.nextPageToken || undefined;
      } while (pageToken);
    }

    cacheGalleryPhotoIds(albumFolderId, photoIds);
    return photoIds;
  })();

  galleryPhotoIdLoads.set(albumFolderId, load);
  try {
    return await load;
  } finally {
    galleryPhotoIdLoads.delete(albumFolderId);
  }
}
