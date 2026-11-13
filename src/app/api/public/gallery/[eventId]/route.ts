import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const album = await prisma.galleryAlbum.findFirst({
      where: {
        id: { equals: eventId, mode: "insensitive" },
        isPublished: true,
        archivedAt: null,
      },
      select: {
        id: true,
        title: true,
        category: true,
        description: true,
        date: true,
        coverUrl: true,
      },
    });

    if (!album) {
      return NextResponse.json({ success: false, message: "Gallery album not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, album });
  } catch (error) {
    console.error("Public gallery album GET error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load this gallery album." },
      { status: 500 }
    );
  }
}
