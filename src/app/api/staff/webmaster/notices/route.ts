import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function verifyWebmasterAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;
  if (!token) return null;

  const session = await verifyStaffSession(token);
  if (!session || (session.role !== "WEBMASTER" && session.role !== "ADMIN")) {
    return null;
  }
  return session;
}

// GET: Fetch all notices ordered by priority & date
export async function GET() {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const notices = await prisma.notice.findMany({
      orderBy: [
        { isImportant: "desc" },
        { date: "desc" },
        { id: "desc" },
      ],
    });

    return NextResponse.json({ success: true, notices }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch notices." },
      { status: 500 }
    );
  }
}

// POST: Publish a new notice
export async function POST(req: Request) {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, category, isImportant, fileUrl, fileType } = body;

    if (!title || !description) {
      return NextResponse.json(
        { success: false, message: "Title and description are required." },
        { status: 400 }
      );
    }

    const created = await prisma.notice.create({
      data: {
        title: String(title).trim(),
        description: String(description).trim(),
        category: category ? String(category).trim() : "Administrative",
        isImportant: Boolean(isImportant),
        fileUrl: fileUrl ? String(fileUrl).trim() : null,
        fileType: fileType ? String(fileType).trim() : null,
      },
    });

    // Revalidate public caches for instant homepage ticker update
    revalidatePath("/");
    revalidatePath("/notices");

    return NextResponse.json({ success: true, notice: created }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to publish notice." },
      { status: 500 }
    );
  }
}

// PUT: Update an existing notice
export async function PUT(req: Request) {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Notice ID is required." }, { status: 400 });
    }

    const body = await req.json();

    const updated = await prisma.notice.update({
      where: { id },
      data: {
        title: body.title !== undefined ? String(body.title).trim() : undefined,
        description: body.description !== undefined ? String(body.description).trim() : undefined,
        category: body.category !== undefined ? String(body.category).trim() : undefined,
        isImportant: body.isImportant !== undefined ? Boolean(body.isImportant) : undefined,
        fileUrl: body.fileUrl !== undefined ? (body.fileUrl ? String(body.fileUrl).trim() : null) : undefined,
        fileType: body.fileType !== undefined ? (body.fileType ? String(body.fileType).trim() : null) : undefined,
      },
    });

    revalidatePath("/");
    revalidatePath("/notices");

    return NextResponse.json({ success: true, notice: updated }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update notice." },
      { status: 500 }
    );
  }
}

// PATCH: Quick toggle important status (controls homepage marquee priority)
export async function PATCH(req: Request) {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Notice ID is required." }, { status: 400 });
    }

    const body = await req.json();
    const updated = await prisma.notice.update({
      where: { id },
      data: { isImportant: Boolean(body.isImportant) },
    });

    revalidatePath("/");
    revalidatePath("/notices");

    return NextResponse.json({ success: true, notice: updated }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to toggle notice importance." },
      { status: 500 }
    );
  }
}

// DELETE: Remove a notice
export async function DELETE(req: Request) {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Notice ID is required." }, { status: 400 });
    }

    await prisma.notice.delete({ where: { id } });

    revalidatePath("/");
    revalidatePath("/notices");

    return NextResponse.json({ success: true, message: "Notice deleted successfully." }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to delete notice." },
      { status: 500 }
    );
  }
}