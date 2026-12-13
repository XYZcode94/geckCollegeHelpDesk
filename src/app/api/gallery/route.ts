import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { galleryAlbums, galleryCategories } from "@/data/galleryData";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category")?.trim();

    let albums = await prisma.galleryAlbum
      .findMany({
        where: {
          isPublished: true,
          archivedAt: null,
          ...(category && category.toUpperCase() !== "ALL"
            ? { category: { equals: category, mode: "insensitive" } }
            : {}),
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      })
      .then((rows) =>
        rows.map((a) => ({
          id: a.id,
          title: a.title,
          category: a.category,
          coverUrl: a.coverUrl || "",
          date: a.date,
          description: a.description,
        }))
      )
      .catch(() => null);

    if (!albums) {
      albums = galleryAlbums
        .filter(
          (a) =>
            !category ||
            category.toUpperCase() === "ALL" ||
            a.category.toLowerCase() === category.toLowerCase()
        )
        .map((a) => ({
          id: a.id,
          title: a.title,
          category: a.category,
          coverUrl: a.cover || "",
          date: a.date,
          description: a.description,
        }));
    }

    const uniqueCategories = Array.from(
      new Set(["ALL", ...albums.map((a) => a.category.trim())])
    );

    return NextResponse.json({
      success: true,
      albums,
      categories: uniqueCategories.length > 1 ? uniqueCategories : galleryCategories,
    });
  } catch (error) {
    console.error("Public Gallery Index GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch gallery albums." },
      { status: 500 }
    );
  }
}
