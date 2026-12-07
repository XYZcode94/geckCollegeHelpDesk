import React from "react";
import prisma from "@/lib/prisma";
import { galleryAlbums, galleryCategories } from "@/data/galleryData";
import {
  GalleryIndexClientView,
  AlbumItem,
} from "@/components/gallery/GalleryIndexClientView";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  path: "/gallery",
  title: "Campus Gallery",
  description:
    "Browse published campus photography and event albums from Government Engineering College Kishanganj.",
});

export default async function GalleryPage() {
  let albums: AlbumItem[] = [];
  let useStaticFallback = false;

  try {
    const dbAlbums = await prisma.galleryAlbum.findMany({
      where: { isPublished: true, archivedAt: null },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    albums = dbAlbums.map((a) => ({
      id: a.id,
      title: a.title,
      category: a.category,
      coverUrl: a.coverUrl || "",
      date: a.date,
      description: a.description,
    }));
  } catch (error) {
    console.error("Database gallery fetch failed, falling back to static:", error);
    useStaticFallback = true;
  }

  if (useStaticFallback) {
    albums = galleryAlbums.map((a) => ({
      id: a.id,
      title: a.title,
      category: a.category,
      coverUrl: a.cover || "",
      date: a.date,
      description: a.description,
    }));
  }

  // Extract unique categories dynamically
  const uniqueCategories = Array.from(
    new Set(["ALL", ...albums.map((a) => a.category.trim())])
  );

  return (
    <GalleryIndexClientView
      initialAlbums={albums}
      categories={uniqueCategories.length > 1 ? uniqueCategories : galleryCategories}
    />
  );
}