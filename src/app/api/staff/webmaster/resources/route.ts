import { NextResponse } from "next/server";
import { getAuthorizedStaff } from "@/lib/authorization";
import prisma from "@/lib/prisma";

const ALLOWED_ROLES = ["WEBMASTER", "ADMIN", "SUPER_ADMIN"];

async function checkAuth() {
  const auth = await getAuthorizedStaff();
  if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
    return null;
  }
  return auth;
}

// GET: Fetch all resources for CMS management
export async function GET() {
  try {
    const auth = await checkAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const resources = await prisma.campusResource.findMany({
      orderBy: [{ category: "asc" }, { title: "asc" }],
    });

    return NextResponse.json({ success: true, resources }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Resources GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

// POST: Register a new resource portal
export async function POST(req: Request) {
  try {
    const auth = await checkAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const {
      title,
      slug,
      category,
      badge,
      description,
      summary,
      importantNotice,
      guideline,
      keyFeatures,
      features,
      tables,
      dataMatrix,
      downloads,
      attachments,
      contactPerson,
      inchargeName,
      contactEmail,
      contactPhone,
      contactOffice,
      externalUrl,
      actionText,
      isActive,
    } = body;

    if (!title?.trim() || !slug?.trim() || !category?.trim() || !description?.trim()) {
      return NextResponse.json(
        { success: false, message: "Title, Slug, Category, and Description are required." },
        { status: 400 }
      );
    }

    const sanitizedSlug = String(slug)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const exists = await prisma.campusResource.findUnique({
      where: { slug: sanitizedSlug },
      select: { id: true },
    });

    if (exists) {
      return NextResponse.json(
        { success: false, message: `Resource with slug '${sanitizedSlug}' already exists.` },
        { status: 409 }
      );
    }

    // Unify normalized values
    const finalFeatures = Array.isArray(keyFeatures)
      ? keyFeatures
      : Array.isArray(features)
      ? features
      : [];

    const finalTables = tables || dataMatrix || null;
    const finalDownloads = Array.isArray(downloads)
      ? downloads
      : Array.isArray(attachments)
      ? attachments
      : [];

    const finalContact = contactPerson || {
      name: inchargeName?.trim() || "Administrative In-Charge",
      role: `${category} Coordinator`,
      email: contactEmail?.trim()?.toLowerCase() || "helpdesk@geckishanganj.ac.in",
      phone: contactPhone?.trim() || "+91 1800-001-9911",
      office: contactOffice?.trim() || "Main Campus Block",
    };

    const resource = await prisma.campusResource.create({
      data: {
        title: title.trim(),
        slug: sanitizedSlug,
        category: category.trim(),
        badge: badge?.trim() || "Official Desk",
        description: description.trim(),
        summary: (summary || description).trim(),
        importantNotice: (importantNotice || guideline)?.trim() || null,
        keyFeatures: finalFeatures,
        tables: finalTables,
        downloads: finalDownloads,
        contactPerson: finalContact,
        externalUrl: externalUrl?.trim() || null,
        actionText: actionText?.trim() || "Access Resource",
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });

    return NextResponse.json({ success: true, resource }, { status: 201 });
  } catch (error) {
    console.error("Webmaster Resources POST Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

// PUT: Update resource portal
export async function PUT(req: Request) {
  try {
    const auth = await checkAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Resource ID is required." }, { status: 400 });
    }

    const body = await req.json();

    const updated = await prisma.campusResource.update({
      where: { id },
      data: {
        title: body.title !== undefined ? String(body.title).trim() : undefined,
        category: body.category !== undefined ? String(body.category).trim() : undefined,
        badge: body.badge !== undefined ? String(body.badge).trim() : undefined,
        description: body.description !== undefined ? String(body.description).trim() : undefined,
        summary: body.summary !== undefined ? String(body.summary).trim() : undefined,
        importantNotice:
          body.importantNotice !== undefined
            ? body.importantNotice ? String(body.importantNotice).trim() : null
            : body.guideline !== undefined
            ? body.guideline ? String(body.guideline).trim() : null
            : undefined,
        keyFeatures: Array.isArray(body.keyFeatures)
          ? body.keyFeatures
          : Array.isArray(body.features)
          ? body.features
          : undefined,
        tables: body.tables !== undefined ? body.tables : body.dataMatrix !== undefined ? body.dataMatrix : undefined,
        downloads: Array.isArray(body.downloads)
          ? body.downloads
          : Array.isArray(body.attachments)
          ? body.attachments
          : undefined,
        contactPerson: body.contactPerson !== undefined ? body.contactPerson : undefined,
        externalUrl: body.externalUrl !== undefined ? (body.externalUrl ? String(body.externalUrl).trim() : null) : undefined,
        actionText: body.actionText !== undefined ? String(body.actionText).trim() : undefined,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
      },
    });

    return NextResponse.json({ success: true, resource: updated }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Resources PUT Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

// PATCH: Toggle active status
export async function PATCH(req: Request) {
  try {
    const auth = await checkAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Resource ID is required." }, { status: 400 });
    }

    const body = await req.json();
    const updated = await prisma.campusResource.update({
      where: { id },
      data: { isActive: Boolean(body.isActive) },
    });

    return NextResponse.json({ success: true, resource: updated }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Resources PATCH Error:", error);
    return NextResponse.json({ success: false, message: "Failed to toggle status." }, { status: 500 });
  }
}

// DELETE: Delete resource
export async function DELETE(req: Request) {
  try {
    const auth = await checkAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, message: "Resource ID is required." }, { status: 400 });
    }

    await prisma.campusResource.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Resource deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Resources DELETE Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}