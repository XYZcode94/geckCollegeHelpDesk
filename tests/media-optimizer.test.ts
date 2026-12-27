import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { PDFDocument, StandardFonts } from "pdf-lib";
import {
  getImageProfileForFolder,
  optimizeUploadedMedia,
} from "../src/lib/mediaOptimizer";

test("folder profiles assign right resize/quality bounds", () => {
  assert.deepEqual(getImageProfileForFolder("faculty-avatars"), {
    maxWidth: 600,
    maxHeight: 600,
    quality: 80,
  });
  assert.deepEqual(getImageProfileForFolder("avatars"), {
    maxWidth: 600,
    maxHeight: 600,
    quality: 80,
  });
  assert.deepEqual(getImageProfileForFolder("gallery"), {
    maxWidth: 1920,
    maxHeight: 1080,
    quality: 82,
  });
  assert.deepEqual(getImageProfileForFolder("grievances"), {
    maxWidth: 1600,
    maxHeight: 1600,
    quality: 80,
  });
});

test("optimizes large PNG avatar by resizing to <= 600px and converting to WebP", async () => {
  const bigPng = await sharp({
    create: {
      width: 1800,
      height: 1200,
      channels: 4,
      background: { r: 233, g: 104, b: 11, alpha: 1 },
    },
  })
    .png()
    .toBuffer();

  const res = await optimizeUploadedMedia(
    bigPng,
    "image/png",
    "faculty-avatars",
    "portrait.png"
  );

  assert.equal(res.kind, "image");
  assert.equal(res.optimized, true);
  assert.equal(res.mimeType, "image/webp");
  assert.equal(res.extension, "webp");
  assert.ok(res.optimizedBytes < res.originalBytes);

  const meta = await sharp(res.buffer).metadata();
  assert.equal(meta.format, "webp");
  assert.ok((meta.width ?? 9999) <= 600);
  assert.ok((meta.height ?? 9999) <= 600);
});

test("corrupt image buffer safely falls back to original without throwing", async () => {
  const corrupt = Buffer.from("not-a-real-image-bytes");
  const res = await optimizeUploadedMedia(
    corrupt,
    "image/jpeg",
    "avatars",
    "broken.jpg"
  );

  assert.equal(res.kind, "image");
  assert.equal(res.optimized, false);
  assert.equal(res.buffer.equals(corrupt), true);
  assert.equal(res.extension, "jpg");
});

test("PDF optimization preserves page count and never corrupts output", async () => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  page.drawText("GEC Kishanganj Official Notice - Searchable Text", {
    x: 40,
    y: 780,
    size: 14,
    font,
  });
  const pdfBytes = Buffer.from(await doc.save({ useObjectStreams: false }));

  const res = await optimizeUploadedMedia(
    pdfBytes,
    "application/pdf",
    "notices",
    "notice.pdf"
  );

  assert.equal(res.kind, "pdf");
  assert.equal(res.mimeType, "application/pdf");
  assert.equal(res.extension, "pdf");
  assert.ok(res.optimizedBytes <= res.originalBytes);

  const reloaded = await PDFDocument.load(res.buffer);
  assert.equal(reloaded.getPageCount(), 1);
});

test("malformed PDF safely falls back to original bytes", async () => {
  const badPdf = Buffer.from("%PDF-1.4 corrupted");
  const res = await optimizeUploadedMedia(
    badPdf,
    "application/pdf",
    "timetables",
    "broken.pdf"
  );

  assert.equal(res.kind, "pdf");
  assert.equal(res.optimized, false);
  assert.equal(res.buffer.equals(badPdf), true);
});

test("unsupported document formats pass through untouched", async () => {
  const txt = Buffer.from("Plain text handout");
  const res = await optimizeUploadedMedia(
    txt,
    "text/plain",
    "student-resources",
    "readme.txt"
  );

  assert.equal(res.kind, "passthrough");
  assert.equal(res.optimized, false);
  assert.equal(res.extension, "txt");
  assert.equal(res.buffer.equals(txt), true);
});
