import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuthorization } from "@/lib/authorization";

export async function GET() {
  try {
    const notices = await prisma.notice.findMany({
      orderBy: { date: "desc" },
    });
    return NextResponse.json({ success: true, data: notices }, { status: 200 });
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
    // Enforce server-side authorization check for notice publishing
    await requireAuthorization({
      requiredPermissions: ["notices.publish"],
    });

    const body = await request.json();
    const { title, description, category, isImportant, fileUrl, fileType } = body;

    if (!title || !description || !category) {
      return NextResponse.json(
        { success: false, message: "Missing required fields." },
        { status: 400 }
      );
    }

    const newNotice = await prisma.notice.create({
      data: {
        title,
        description,
        category,
        isImportant: Boolean(isImportant),
        fileUrl: fileUrl || null,
        fileType: fileType || null,
      },
    });

    return NextResponse.json(
      { success: true, message: "Notice published successfully.", data: newNotice },
      { status: 201 }
    );
  } catch (error: any) {
    if (error?.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { success: false, message: "Authentication required to publish notices." },
        { status: 401 }
      );
    }

    if (error?.message?.startsWith("FORBIDDEN")) {
      return NextResponse.json(
        { success: false, message: "You do not have permission to publish notices." },
        { status: 403 }
      );
    }

    console.error("Failed to create notice:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}