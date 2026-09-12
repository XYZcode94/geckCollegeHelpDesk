import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAuthorizedStaff } from "@/lib/authorization";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = ["WEBMASTER", "ADMIN", "SUPER_ADMIN"];

async function checkWebmasterAccess() {
  const auth = await getAuthorizedStaff();
  if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
    return null;
  }
  return auth;
}

// GET: Fetch all notices ordered by priority & date
export async function GET() {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const notices = await prisma.notice.findMany({
      orderBy: [
        { isImportant: "desc" },
        { date: "desc" },
        { id: "desc" },
      ],
    });

    return NextResponse.json({ success: true, notices }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Notices GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch notices." },
      { status: 500 }
    );
  }
}

// POST: Publish a new notice
export async function POST(req: Request) {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { title, description, category, isImportant, fileUrl, fileType } = body;

    if (!title?.trim() || !description?.trim()) {
      return NextResponse.json(
        { success: false, message: "Title and description are required." },
        { status: 400 }
      );
    }

    const created = await prisma.notice.create({
      data: {
        title: String(title).trim(),
        description: String(description).trim(),
        category: category ? String(category).trim().toUpperCase() : "ADMINISTRATIVE",
        isImportant: Boolean(isImportant),
        fileUrl: fileUrl ? String(fileUrl).trim() : null,
        fileType: fileType ? String(fileType).trim() : null,
      },
    });

    // Revalidate public caches for instant updates
    revalidatePath("/");
    revalidatePath("/notices");

    return NextResponse.json({ success: true, notice: created }, { status: 201 });
  } catch (error) {
    console.error("Webmaster Notices POST Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to publish notice." },
      { status: 500 }
    );
  }
}

// PUT: Update an existing notice
export async function PUT(req: Request) {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Notice ID is required." }, { status: 400 });
    }

    const existingNotice = await prisma.notice.findUnique({ where: { id }, select: { id: true } });
    if (!existingNotice) {
      return NextResponse.json({ success: false, message: "Notice not found." }, { status: 404 });
    }

    const body = await req.json();

    const updated = await prisma.notice.update({
      where: { id },
      data: {
        title: body.title !== undefined ? String(body.title).trim() : undefined,
        description: body.description !== undefined ? String(body.description).trim() : undefined,
        category: body.category !== undefined ? String(body.category).trim().toUpperCase() : undefined,
        isImportant: body.isImportant !== undefined ? Boolean(body.isImportant) : undefined,
        fileUrl: body.fileUrl !== undefined ? (body.fileUrl ? String(body.fileUrl).trim() : null) : undefined,
        fileType: body.fileType !== undefined ? (body.fileType ? String(body.fileType).trim() : null) : undefined,
      },
    });

    revalidatePath("/");
    revalidatePath("/notices");

    return NextResponse.json({ success: true, notice: updated }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Notices PUT Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update notice." },
      { status: 500 }
    );
  }
}

// PATCH: Quick toggle important status (controls homepage marquee priority)
export async function PATCH(req: Request) {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Notice ID is required." }, { status: 400 });
    }

    const existingNotice = await prisma.notice.findUnique({ where: { id }, select: { id: true } });
    if (!existingNotice) {
      return NextResponse.json({ success: false, message: "Notice not found." }, { status: 404 });
    }

    const body = await req.json();
    const updated = await prisma.notice.update({
      where: { id },
      data: { isImportant: Boolean(body.isImportant) },
    });

    revalidatePath("/");
    revalidatePath("/notices");

    return NextResponse.json({ success: true, notice: updated }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Notices PATCH Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to toggle notice importance." },
      { status: 500 }
    );
  }
}

// DELETE: Remove a notice
export async function DELETE(req: Request) {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Notice ID is required." }, { status: 400 });
    }

    const existingNotice = await prisma.notice.findUnique({ where: { id }, select: { id: true } });
    if (!existingNotice) {
      return NextResponse.json({ success: false, message: "Notice not found." }, { status: 404 });
    }

    await prisma.notice.delete({ where: { id } });

    revalidatePath("/");
    revalidatePath("/notices");

    return NextResponse.json({ success: true, message: "Notice deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Notices DELETE Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete notice." },
      { status: 500 }
    );
  }
}