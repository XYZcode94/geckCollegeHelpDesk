import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { requireAuthorization } from "@/lib/authorization";
import { canPublishGalleryAlbum, galleryAlbumInputSchema } from "@/lib/gallery";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

const isAuthorizationError = (error: unknown) =>
  error instanceof Error &&
  ["UNAUTHORIZED", "FORBIDDEN_ROLE", "FORBIDDEN_PERMISSION"].includes(error.message);

function authorizationResponse(error: unknown) {
  const status = error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 403;
  return NextResponse.json(
    { success: false, message: status === 401 ? "Unauthorized." : "Forbidden." },
    { status }
  );
}

function validationResponse(error: { issues: Array<{ message: string }> }) {
  return NextResponse.json(
    { success: false, message: error.issues[0]?.message || "Invalid gallery album." },
    { status: 400 }
  );
}

function isUniqueConstraintError(error: unknown) {
  return error !== null && typeof error === "object" && "code" in error && error.code === "P2002";
}

async function getManagerAuth() {
  return requireAuthorization({ requiredPermissions: ["gallery.manage"] });
}

function buildGalleryData(
  input: ReturnType<typeof galleryAlbumInputSchema.parse>
): Omit<Prisma.GalleryAlbumCreateInput, "id"> {
  return {
    title: input.title,
    category: input.category,
    coverUrl: input.coverUrl,
    folderId: input.folderId,
    date: input.date,
    description: input.description,
  };
}

export async function GET() {
  try {
    await getManagerAuth();
    const albums = await prisma.galleryAlbum.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ success: true, albums });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster gallery GET error:", error);
    return NextResponse.json({ success: false, message: "Failed to load gallery albums." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await getManagerAuth();
    const body = await request.json().catch(() => null);
    const parsed = galleryAlbumInputSchema.safeParse(body);
    if (!parsed.success) return validationResponse(parsed.error);

    const highestSortOrder = await prisma.galleryAlbum.aggregate({ _max: { sortOrder: true } });
    const album = await prisma.galleryAlbum.create({
      data: {
        ...buildGalleryData(parsed.data),
        isPublished: false,
        sortOrder: (highestSortOrder._max.sortOrder ?? -1) + 1,
      },
    });
    return NextResponse.json({ success: true, album }, { status: 201 });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    if (isUniqueConstraintError(error)) {
      return NextResponse.json({ success: false, message: "An album with that identifier already exists." }, { status: 409 });
    }
    console.error("Webmaster gallery POST error:", error);
    return NextResponse.json({ success: false, message: "Failed to create gallery album." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    await getManagerAuth();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Gallery album ID is required." }, { status: 400 });
    }
    const current = await prisma.galleryAlbum.findUnique({ where: { id }, select: { id: true } });
    if (!current) {
      return NextResponse.json({ success: false, message: "Gallery album not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const parsed = galleryAlbumInputSchema.safeParse(body);
    if (!parsed.success) return validationResponse(parsed.error);

    const album = await prisma.galleryAlbum.update({
      where: { id },
      data: { ...buildGalleryData(parsed.data), isPublished: false },
    });
    return NextResponse.json({ success: true, album });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster gallery PUT error:", error);
    return NextResponse.json({ success: false, message: "Failed to update gallery album." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    await getManagerAuth();
    const id = new URL(request.url).searchParams.get("id");
    const body = await request.json().catch(() => null);
    const actions = ["publish", "unpublish", "archive", "restore"] as const;
    if (!id || !actions.includes(body?.action)) {
      return NextResponse.json({ success: false, message: "Gallery album ID and valid action are required." }, { status: 400 });
    }

    const current = await prisma.galleryAlbum.findUnique({ where: { id } });
    if (!current) {
      return NextResponse.json({ success: false, message: "Gallery album not found." }, { status: 404 });
    }

    let data: Prisma.GalleryAlbumUpdateInput;
    if (body.action === "publish") {
      if (!canPublishGalleryAlbum(current)) {
        return NextResponse.json(
          { success: false, message: "Configure a valid Google Drive folder before publishing this album." },
          { status: 400 }
        );
      }
      data = { isPublished: true, archivedAt: null };
    } else if (body.action === "unpublish") {
      data = { isPublished: false };
    } else if (body.action === "archive") {
      data = { isPublished: false, archivedAt: new Date() };
    } else {
      data = { isPublished: false, archivedAt: null };
    }

    const album = await prisma.galleryAlbum.update({ where: { id }, data });
    return NextResponse.json({ success: true, album });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster gallery PATCH error:", error);
    return NextResponse.json({ success: false, message: "Failed to update gallery album state." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await getManagerAuth();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Gallery album ID is required." }, { status: 400 });
    }
    const current = await prisma.galleryAlbum.findUnique({
      where: { id },
      select: { isPublished: true },
    });
    if (!current) {
      return NextResponse.json({ success: false, message: "Gallery album not found." }, { status: 404 });
    }
    if (current.isPublished) {
      return NextResponse.json({ success: false, message: "Unpublish or archive the album before deleting it." }, { status: 400 });
    }

    await prisma.galleryAlbum.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster gallery DELETE error:", error);
    return NextResponse.json({ success: false, message: "Failed to delete gallery album." }, { status: 500 });
  }
}
