import { NextResponse } from "next/server";
import { getAuthorizedStaff } from "@/lib/authorization";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

const ALLOWED_ROLES = ["WEBMASTER", "ADMIN", "SUPER_ADMIN"];

async function checkWebmasterAccess() {
  const auth = await getAuthorizedStaff();
  if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
    return null;
  }
  return auth;
}

// GET: Fetch all student resources
export async function GET() {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const resources = await prisma.studentResource.findMany({
      orderBy: [{ category: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ success: true, resources }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Resources GET Error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch resources." }, { status: 500 });
  }
}

// POST: Create a new resource with Hybrid JSON
export async function POST(req: Request) {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const {
      title,
      slug,
      category,
      description,
      badge,
      guideline,
      externalUrl,
      fileUrl,
      fileName,
      inchargeName,
      contactEmail,
      contactPhone,
      features,
      dataMatrix,
      attachments,
      isActive,
    } = body;

    if (!title?.trim() || !slug?.trim() || !category?.trim()) {
      return NextResponse.json(
        { success: false, message: "Title, Slug, and Category are required." },
        { status: 400 }
      );
    }

    const sanitizedSlug = String(slug).trim().toLowerCase();

    const existingSlug = await prisma.studentResource.findUnique({
      where: { slug: sanitizedSlug },
      select: { id: true },
    });

    if (existingSlug) {
      return NextResponse.json(
        { success: false, message: `Resource with slug '${sanitizedSlug}' already exists.` },
        { status: 409 }
      );
    }

    const created = await prisma.studentResource.create({
      data: {
        title: String(title).trim(),
        slug: sanitizedSlug,
        category: String(category).trim().toUpperCase(),
        description: description ? String(description).trim() : null,
        badge: badge ? String(badge).trim() : null,
        guideline: guideline ? String(guideline).trim() : null,
        externalUrl: externalUrl ? String(externalUrl).trim() : null,
        fileUrl: fileUrl ? String(fileUrl).trim() : null,
        fileName: fileName ? String(fileName).trim() : null,
        inchargeName: inchargeName ? String(inchargeName).trim() : null,
        contactEmail: contactEmail ? String(contactEmail).trim().toLowerCase() : null,
        contactPhone: contactPhone ? String(contactPhone).trim() : null,
        features: (Array.isArray(features) ? features : []) as Prisma.InputJsonValue,
        dataMatrix: (dataMatrix && typeof dataMatrix === "object" ? dataMatrix : {}) as Prisma.InputJsonValue,
        attachments: (Array.isArray(attachments) ? attachments : []) as Prisma.InputJsonValue,
        isActive: Boolean(isActive),
      },
    });

    return NextResponse.json({ success: true, resource: created }, { status: 201 });
  } catch (error) {
    console.error("Webmaster Resources POST Error:", error);
    return NextResponse.json({ success: false, message: "Failed to create resource." }, { status: 500 });
  }
}

// PUT: Update an existing resource
export async function PUT(req: Request) {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Resource ID is required." }, { status: 400 });
    }

    const existingResource = await prisma.studentResource.findUnique({ where: { id }, select: { id: true } });
    if (!existingResource) {
      return NextResponse.json({ success: false, message: "Resource not found." }, { status: 404 });
    }

    const body = await req.json();

    const updated = await prisma.studentResource.update({
      where: { id },
      data: {
        title: body.title !== undefined ? String(body.title).trim() : undefined,
        slug: body.slug !== undefined ? String(body.slug).trim().toLowerCase() : undefined,
        category: body.category !== undefined ? String(body.category).trim().toUpperCase() : undefined,
        description: body.description !== undefined ? (body.description ? String(body.description).trim() : null) : undefined,
        badge: body.badge !== undefined ? (body.badge ? String(body.badge).trim() : null) : undefined,
        guideline: body.guideline !== undefined ? (body.guideline ? String(body.guideline).trim() : null) : undefined,
        externalUrl: body.externalUrl !== undefined ? (body.externalUrl ? String(body.externalUrl).trim() : null) : undefined,
        fileUrl: body.fileUrl !== undefined ? (body.fileUrl ? String(body.fileUrl).trim() : null) : undefined,
        fileName: body.fileName !== undefined ? (body.fileName ? String(body.fileName).trim() : null) : undefined,
        inchargeName: body.inchargeName !== undefined ? (body.inchargeName ? String(body.inchargeName).trim() : null) : undefined,
        contactEmail: body.contactEmail !== undefined ? (body.contactEmail ? String(body.contactEmail).trim().toLowerCase() : null) : undefined,
        contactPhone: body.contactPhone !== undefined ? (body.contactPhone ? String(body.contactPhone).trim() : null) : undefined,
        features: body.features !== undefined ? ((Array.isArray(body.features) ? body.features : []) as Prisma.InputJsonValue) : undefined,
        dataMatrix: body.dataMatrix !== undefined ? ((body.dataMatrix && typeof body.dataMatrix === "object" ? body.dataMatrix : {}) as Prisma.InputJsonValue) : undefined,
        attachments: body.attachments !== undefined ? ((Array.isArray(body.attachments) ? body.attachments : []) as Prisma.InputJsonValue) : undefined,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
      },
    });

    return NextResponse.json({ success: true, resource: updated }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Resources PUT Error:", error);
    return NextResponse.json({ success: false, message: "Failed to update resource." }, { status: 500 });
  }
}

// PATCH: Quick toggle active state
export async function PATCH(req: Request) {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Resource ID is required." }, { status: 400 });
    }

    const existingResource = await prisma.studentResource.findUnique({ where: { id }, select: { id: true } });
    if (!existingResource) {
      return NextResponse.json({ success: false, message: "Resource not found." }, { status: 404 });
    }

    const body = await req.json();
    const updated = await prisma.studentResource.update({
      where: { id },
      data: { isActive: Boolean(body.isActive) },
    });

    return NextResponse.json({ success: true, resource: updated }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Resources PATCH Error:", error);
    return NextResponse.json({ success: false, message: "Failed to toggle status." }, { status: 500 });
  }
}

// DELETE: Remove resource
export async function DELETE(req: Request) {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Resource ID is required." }, { status: 400 });
    }

    const existingResource = await prisma.studentResource.findUnique({ where: { id }, select: { id: true } });
    if (!existingResource) {
      return NextResponse.json({ success: false, message: "Resource not found." }, { status: 404 });
    }

    await prisma.studentResource.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Resource deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Resources DELETE Error:", error);
    return NextResponse.json({ success: false, message: "Failed to delete resource." }, { status: 500 });
  }
}