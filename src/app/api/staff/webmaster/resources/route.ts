import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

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

// GET: Fetch all student resources
export async function GET() {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const resources = await prisma.studentResource.findMany({
      orderBy: [{ category: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ success: true, resources }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

// POST: Create a new resource
export async function POST(req: Request) {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      slug,
      category,
      description,
      externalUrl,
      fileUrl,
      fileName,
      inchargeName,
      contactEmail,
      contactPhone,
      isActive,
    } = body;

    if (!title || !slug || !category) {
      return NextResponse.json(
        { success: false, message: "Title, Slug, and Category are required." },
        { status: 400 }
      );
    }

    const existingSlug = await prisma.studentResource.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (existingSlug) {
      return NextResponse.json(
        { success: false, message: `Resource with slug '${slug}' already exists.` },
        { status: 409 }
      );
    }

    const created = await prisma.studentResource.create({
      data: {
        title: String(title).trim(),
        slug: String(slug).trim().toLowerCase(),
        category: String(category).trim(),
        description: description ? String(description).trim() : null,
        externalUrl: externalUrl ? String(externalUrl).trim() : null,
        fileUrl: fileUrl ? String(fileUrl).trim() : null,
        fileName: fileName ? String(fileName).trim() : null,
        inchargeName: inchargeName ? String(inchargeName).trim() : null,
        contactEmail: contactEmail ? String(contactEmail).trim().toLowerCase() : null,
        contactPhone: contactPhone ? String(contactPhone).trim() : null,
        isActive: Boolean(isActive),
      },
    });

    return NextResponse.json({ success: true, resource: created }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

// PUT: Update an existing resource
export async function PUT(req: Request) {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Resource ID required" }, { status: 400 });
    }

    const body = await req.json();
    const updated = await prisma.studentResource.update({
      where: { id },
      data: {
        title: body.title,
        slug: body.slug,
        category: body.category,
        description: body.description,
        externalUrl: body.externalUrl,
        fileUrl: body.fileUrl,
        fileName: body.fileName,
        inchargeName: body.inchargeName,
        contactEmail: body.contactEmail,
        contactPhone: body.contactPhone,
        isActive: body.isActive,
      },
    });

    return NextResponse.json({ success: true, resource: updated }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

// PATCH: Quick toggle active state
export async function PATCH(req: Request) {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Resource ID required" }, { status: 400 });
    }

    const body = await req.json();
    const updated = await prisma.studentResource.update({
      where: { id },
      data: { isActive: Boolean(body.isActive) },
    });

    return NextResponse.json({ success: true, resource: updated }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

// DELETE: Remove resource
export async function DELETE(req: Request) {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Resource ID required" }, { status: 400 });
    }

    await prisma.studentResource.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Resource deleted." }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}