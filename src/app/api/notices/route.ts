import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category")?.trim();
    const query = searchParams.get("query")?.trim();

    const where: any = {};

    if (category && category.toUpperCase() !== "ALL") {
      where.category = { equals: category, mode: "insensitive" };
    }

    if (query) {
      where.OR = [
        { title: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
      ];
    }

    const notices = await prisma.notice.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        isImportant: true,
        fileUrl: true,
        fileType: true,
        date: true,
      },
      orderBy: [
        { isImportant: "desc" },
        { date: "desc" },
        { id: "desc" },
      ],
      take: 50,
    });

    // Normalize output to satisfy both schema conventions (description/content, fileUrl/attachmentUrl, date/publishedAt)
    const normalized = notices.map((n) => {
      const timestamp = n.date ? new Date(n.date).toISOString() : new Date().toISOString();
      return {
        id: n.id,
        title: n.title,
        description: n.description,
        content: n.description,
        category: n.category,
        isImportant: Boolean(n.isImportant),
        fileUrl: n.fileUrl,
        fileType: n.fileType,
        attachmentUrl: n.fileUrl,
        date: timestamp,
        publishedAt: timestamp,
        createdAt: timestamp,
        author: {
          fullName: "Office of the Registrar",
          designation: "Administrative Gazette Registry",
          role: "REGISTRAR",
        },
      };
    });

    return NextResponse.json(
      {
        success: true,
        data: normalized,
        notices: normalized,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("Failed to fetch notices:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    // Authenticate publishing authority (Registrar, Dean, or Admin)
    const session = await getStaffSession(request);
    const authorizedRoles = ["REGISTRAR", "DEAN", "ADMIN", "SUPER_ADMIN"];

    if (!session || !authorizedRoles.includes(session.role)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Insufficient administrative privileges to publish circulars." },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const { title, description, content, category, isImportant, fileUrl, attachmentUrl, fileType } = body;
    const noticeTitle = title?.trim();
    const noticeDesc = (description || content)?.trim();
    const noticeCategory = category?.trim();

    if (!noticeTitle || !noticeDesc || !noticeCategory) {
      return NextResponse.json(
        { success: false, message: "Title, description/content, and category are required." },
        { status: 400 }
      );
    }

    const resolvedFileUrl = fileUrl || attachmentUrl;

    const newNotice = await prisma.notice.create({
      data: {
        title: String(noticeTitle),
        description: String(noticeDesc),
        category: String(noticeCategory).toUpperCase(),
        isImportant: Boolean(isImportant),
        fileUrl: resolvedFileUrl ? String(resolvedFileUrl).trim() : null,
        fileType: fileType ? String(fileType).trim() : null,
        date: new Date(),
      },
    });

    const timestamp = newNotice.date ? newNotice.date.toISOString() : new Date().toISOString();
    const formatted = {
      ...newNotice,
      content: newNotice.description,
      attachmentUrl: newNotice.fileUrl,
      publishedAt: timestamp,
      author: {
        fullName: session.fullName || "Office of the Registrar",
        designation: session.role === "REGISTRAR" ? "Registrar" : session.role,
        role: session.role,
      },
    };

    return NextResponse.json(
      {
        success: true,
        message: "Notice published successfully.",
        data: formatted,
        notice: formatted,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create notice:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}