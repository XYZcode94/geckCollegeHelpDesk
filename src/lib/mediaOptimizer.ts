import sharp from "sharp";
import { PDFDocument } from "pdf-lib";

export interface ImageProfile {
  maxWidth: number;
  maxHeight: number;
  quality: number;
}

export interface MediaOptimizationResult {
  buffer: Buffer;
  mimeType: string;
  extension: string;
  originalBytes: number;
  optimizedBytes: number;
  optimized: boolean;
  savedPercent: number;
  kind: "image" | "pdf" | "passthrough";
}

const IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const AVATAR_FOLDERS = new Set([
  "avatars",
  "student-avatars",
  "staff-avatars",
  "faculty-avatars",
]);

const BANNER_FOLDERS = new Set([
  "gallery",
  "department-banners",
  "campus-facilities",
]);

const EVIDENCE_FOLDERS = new Set(["grievances", "notices"]);

export function getImageProfileForFolder(folder: string): ImageProfile {
  const key = (folder || "").toLowerCase().trim();
  if (AVATAR_FOLDERS.has(key)) {
    return { maxWidth: 600, maxHeight: 600, quality: 80 };
  }
  if (BANNER_FOLDERS.has(key)) {
    return { maxWidth: 1920, maxHeight: 1080, quality: 82 };
  }
  if (EVIDENCE_FOLDERS.has(key)) {
    return { maxWidth: 1600, maxHeight: 1600, quality: 80 };
  }
  return { maxWidth: 1600, maxHeight: 1600, quality: 80 };
}

function buildPassthrough(
  buffer: Buffer,
  mimeType: string,
  extension: string,
  kind: "image" | "pdf" | "passthrough"
): MediaOptimizationResult {
  return {
    buffer,
    mimeType,
    extension,
    originalBytes: buffer.length,
    optimizedBytes: buffer.length,
    optimized: false,
    savedPercent: 0,
    kind,
  };
}

function calcSavedPercent(originalBytes: number, optimizedBytes: number): number {
  if (originalBytes <= 0 || optimizedBytes >= originalBytes) return 0;
  return Math.round(((originalBytes - optimizedBytes) / originalBytes) * 100);
}

/**
 * Optimizes uploaded image and PDF buffers safely before storing in Cloudinary.
 *
 * - Images (JPEG/PNG/WebP): auto-rotate from EXIF, strip metadata, resize with
 *   fit:"inside" (no upscaling), and encode to WebP. Falls back to the original
 *   buffer if compression fails or yields a larger output.
 * - PDFs: structural re-save via pdf-lib with useObjectStreams:true, preserving
 *   searchable text, fonts, vectors, links, and layout. Falls back to the
 *   original buffer if encrypted/malformed or not smaller.
 * - Other formats (DOC/DOCX/TXT): passed through untouched.
 */
export async function optimizeUploadedMedia(
  input: Buffer,
  mimeType: string,
  folder: string,
  fileName: string
): Promise<MediaOptimizationResult> {
  const normalizedMime = (mimeType || "").toLowerCase().trim();
  const rawExt =
    (fileName || "").split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "";
  const originalBytes = input.length;

  // 1. Images -> sharp resize + WebP conversion
  if (IMAGE_MIMES.has(normalizedMime)) {
    const fallbackExt = rawExt || "jpg";
    try {
      const profile = getImageProfileForFolder(folder);
      const output = await sharp(input)
        .rotate()
        .resize({
          width: profile.maxWidth,
          height: profile.maxHeight,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: profile.quality, effort: 4 })
        .toBuffer();

      // Only adopt WebP output when it actually saves bytes (or resized from a large non-WebP)
      if (output.length > 0 && output.length < originalBytes) {
        return {
          buffer: output,
          mimeType: "image/webp",
          extension: "webp",
          originalBytes,
          optimizedBytes: output.length,
          optimized: true,
          savedPercent: calcSavedPercent(originalBytes, output.length),
          kind: "image",
        };
      }
      return buildPassthrough(input, normalizedMime, fallbackExt, "image");
    } catch {
      return buildPassthrough(input, normalizedMime, fallbackExt, "image");
    }
  }

  // 2. PDFs -> safe structural optimization via pdf-lib (preserves searchable text & layout)
  if (normalizedMime === "application/pdf") {
    const fallbackExt = rawExt || "pdf";
    try {
      const doc = await PDFDocument.load(input, {
        ignoreEncryption: true,
        updateMetadata: false,
      });
      const savedBytes = await doc.save({
        useObjectStreams: true,
        addDefaultPage: false,
      });
      const output = Buffer.from(savedBytes);

      if (output.length > 0 && output.length < originalBytes) {
        return {
          buffer: output,
          mimeType: "application/pdf",
          extension: "pdf",
          originalBytes,
          optimizedBytes: output.length,
          optimized: true,
          savedPercent: calcSavedPercent(originalBytes, output.length),
          kind: "pdf",
        };
      }
      return buildPassthrough(input, normalizedMime, fallbackExt, "pdf");
    } catch {
      return buildPassthrough(input, normalizedMime, fallbackExt, "pdf");
    }
  }

  // 3. Unsupported formats (DOC/DOCX/TXT/etc.) -> passthrough without corruption
  return buildPassthrough(input, normalizedMime, rawExt || "bin", "passthrough");
}
