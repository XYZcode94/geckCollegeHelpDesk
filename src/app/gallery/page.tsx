import React from "react";
import prisma from "@/lib/prisma";
import {
  GalleryIndexClientView,
  AlbumItem,
} from "@/components/gallery/GalleryIndexClientView";
import BackToHome from "@/components/navigation/BackToHome";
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
    console.error("Database gallery fetch failed:", error);
  }

  const uniqueCategories = Array.from(
    new Set(["ALL", ...albums.map((a) => a.category.trim()).filter(Boolean)])
  );

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <BackToHome currentPage="Gallery" className="mb-0" />
      </div>
      <GalleryIndexClientView
        initialAlbums={albums}
        categories={uniqueCategories}
      />
    </div>
  );
}
