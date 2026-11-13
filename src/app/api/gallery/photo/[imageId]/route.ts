import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getGalleryDriveAuth, getGalleryDriveClient, getGalleryPhotoIds } from "@/lib/gallery-drive";

export const dynamic = "force-dynamic";

const imageIdPattern = /^[a-zA-Z0-9_-]{10,200}$/;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ imageId: string }> }
) {
  try {
    const { imageId } = await params;
    if (!imageIdPattern.test(imageId)) {
      return NextResponse.json({ success: false, message: "Invalid gallery image ID." }, { status: 400 });
    }

    const albums = await prisma.galleryAlbum.findMany({
      where: { isPublished: true, archivedAt: null, folderId: { not: null } },
      select: { folderId: true },
    });
    const allowedFolderIds = new Set(
      albums.flatMap(({ folderId }) => folderId ? [folderId] : [])
    );
    if (allowedFolderIds.size === 0) {
      return NextResponse.json({ success: false, message: "Gallery image not found." }, { status: 404 });
    }

    const drive = getGalleryDriveClient();
    const belongsToPublishedAlbum = (
      await Promise.all(
        [...allowedFolderIds].map(async (folderId) =>
          (await getGalleryPhotoIds(drive, folderId)).has(imageId)
        )
      )
    ).some(Boolean);
    if (!belongsToPublishedAlbum) {
      return NextResponse.json({ success: false, message: "Gallery image not found." }, { status: 404 });
    }

    const metadata = await drive.files.get({
      fileId: imageId,
      fields: "mimeType,thumbnailLink",
    });
    if (!metadata.data.mimeType || !allowedImageTypes.has(metadata.data.mimeType)) {
      return NextResponse.json({ success: false, message: "Gallery image not found." }, { status: 404 });
    }

    if (
      new URL(_request.url).searchParams.get("variant") === "thumbnail" &&
      metadata.data.thumbnailLink
    ) {
      const auth = await getGalleryDriveAuth().getClient();
      const thumbnail = await auth.request<ArrayBuffer>({
        url: metadata.data.thumbnailLink,
        responseType: "arraybuffer",
      });

      return new Response(thumbnail.data, {
        headers: {
          "Content-Type": thumbnail.headers.get("content-type") || metadata.data.mimeType,
          "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    const image = await drive.files.get(
      { fileId: imageId, alt: "media" },
      { responseType: "stream" }
    );
    const iterator = image.data[Symbol.asyncIterator]();
    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        try {
          const { done, value } = await iterator.next();
          if (done) {
            controller.close();
          } else {
            controller.enqueue(Buffer.isBuffer(value) ? value : Buffer.from(value));
          }
        } catch (error) {
          controller.error(error);
        }
      },
      cancel() {
        image.data.destroy();
      },
    });

    return new Response(body, {
      headers: {
        "Content-Type": metadata.data.mimeType,
        "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Gallery photo proxy error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load this gallery photo." },
      { status: 500 }
    );
  }
}
