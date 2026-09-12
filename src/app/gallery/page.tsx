import React from "react";
import prisma from "@/lib/prisma";
import { galleryAlbums, galleryCategories } from "@/data/galleryData";
import {
  GalleryIndexClientView,
  AlbumItem,
} from "@/components/gallery/GalleryIndexClientView";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  let albums: AlbumItem[] = [];

  try {
    const dbAlbums = await prisma.galleryAlbum.findMany({
      orderBy: { createdAt: "desc" },
    });

    if (dbAlbums.length > 0) {
      albums = dbAlbums.map((a) => ({
        id: a.id,
        title: a.title,
        category: a.category,
        coverUrl: a.coverUrl,
        date: a.date,
        description: a.description,
      }));
    }
  } catch (error) {
    console.error("Database gallery fetch failed, falling back to static:", error);
  }

  // Fallback to static mock datasets
  if (albums.length === 0) {
    albums = galleryAlbums.map((a) => ({
      id: a.id,
      title: a.title,
      category: a.category,
      coverUrl: a.cover,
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