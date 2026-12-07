import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { galleryAlbums } from "@/data/galleryData";
import { createPageMetadata } from "@/lib/seo";

interface GalleryLayoutProps {
  children: React.ReactNode;
  params: Promise<{ eventId: string }>;
}

export async function generateMetadata({
  params,
}: GalleryLayoutProps): Promise<Metadata> {
  const { eventId } = await params;

  try {
    const album = await prisma.galleryAlbum.findFirst({
      where: {
        id: { equals: eventId, mode: "insensitive" },
        isPublished: true,
        archivedAt: null,
      },
      select: { id: true, title: true, description: true },
    });

    if (album) {
      return createPageMetadata({
        path: `/gallery/${encodeURIComponent(album.id)}`,
        title: album.title,
        description: album.description,
      });
    }

    return {
      title: "Gallery Album Not Found",
      robots: { index: false, follow: false },
    };
  } catch (error) {
    console.warn("Gallery metadata lookup failed; checking static public albums:", error);
    const album = galleryAlbums.find((item) => item.id === eventId);
    if (album) {
      return createPageMetadata({
        path: `/gallery/${encodeURIComponent(album.id)}`,
        title: album.title,
        description: album.description,
      });
    }
    return {
      title: "Gallery Album Not Found",
      robots: { index: false, follow: false },
    };
  }
}

export default function GalleryAlbumLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
