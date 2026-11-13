import assert from "node:assert/strict";
import test from "node:test";
import { canPublishGalleryAlbum, galleryAlbumInputSchema, buildPublicGalleryWhere } from "../src/lib/gallery";
import { galleryAlbums } from "../src/data/galleryData";
import { ROLE_PERMISSIONS } from "../src/lib/authorization";

test("gallery schema keeps the existing album IDs and maps their separate photo folders", () => {
  assert.deepEqual(galleryAlbums.map(({ id }) => id), ["freshers2K24", "sportsFest2K25"]);
  assert.equal(galleryAlbums.every(({ cover }) => cover === null), true);
  assert.equal(galleryAlbums.find(({ id }) => id === "freshers2K24")?.folderId, null);
  assert.match(galleryAlbums.find(({ id }) => id === "sportsFest2K25")?.folderId || "", /^[a-zA-Z0-9_-]{10,200}$/);
});

test("gallery management accepts Google Drive folder URLs and rejects unsafe cover URLs", () => {
  const parsed = galleryAlbumInputSchema.safeParse({
    title: "Campus event",
    category: "Cultural",
    coverUrl: null,
    folderId: "https://drive.google.com/drive/folders/1qYuXP2IaGSyjLExK5R47Ei-QGmDp0NXP",
    date: "October 2026",
    description: "Approved event album.",
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.folderId, "1qYuXP2IaGSyjLExK5R47Ei-QGmDp0NXP");
  }

  assert.equal(
    galleryAlbumInputSchema.safeParse({
      title: "Campus event",
      category: "Cultural",
      coverUrl: "javascript:alert(1)",
      folderId: "not a folder",
      date: "October 2026",
      description: "Approved event album.",
    }).success,
    false
  );
});

test("gallery public filtering excludes drafts and archived albums", () => {
  assert.deepEqual(buildPublicGalleryWhere(), { isPublished: true, archivedAt: null });
  assert.equal(canPublishGalleryAlbum({ folderId: "1qYuXP2IaGSyjLExK5R47Ei-QGmDp0NXP" }), true);
  assert.equal(canPublishGalleryAlbum({ folderId: null }), false);
});

test("Webmaster has explicit gallery viewing and management permissions", () => {
  assert.equal(ROLE_PERMISSIONS.WEBMASTER.includes("gallery.view"), true);
  assert.equal(ROLE_PERMISSIONS.WEBMASTER.includes("gallery.manage"), true);
});
