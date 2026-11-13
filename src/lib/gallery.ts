import { z } from "zod";
import type { Prisma } from "@prisma/client";

function isSafeAssetUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function normalizeFolderId(value: string) {
  const match =
    value.match(/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]+)/) ||
    value.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return match?.[1] || value;
}

export const galleryAlbumInputSchema = z.object({
  title: z.string().trim().min(1).max(180),
  category: z.string().trim().min(1).max(80),
  coverUrl: z
    .string()
    .trim()
    .max(2048)
    .nullable()
    .transform((value) => value || null)
    .refine((value) => !value || isSafeAssetUrl(value), {
      message: "Cover image must use a relative path or HTTPS URL.",
    }),
  folderId: z
    .string()
    .trim()
    .max(512)
    .nullable()
    .transform((value) => value || null)
    .transform((value) => value ? normalizeFolderId(value) : null)
    .refine((value) => !value || /^[a-zA-Z0-9_-]{10,200}$/.test(value), {
      message: "Enter a valid Google Drive folder ID or folder URL.",
    }),
  date: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(1000),
});

export function canPublishGalleryAlbum(album: {
  folderId: string | null;
}) {
  return Boolean(album.folderId);
}

export function buildPublicGalleryWhere(): Prisma.GalleryAlbumWhereInput {
  return { isPublished: true, archivedAt: null };
}
