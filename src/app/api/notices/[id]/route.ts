import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const AUTHORIZED_ROLES = ["REGISTRAR", "DEAN", "ADMIN", "SUPER_ADMIN"];

// 1. Fetch Single Notice
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id?.trim()) {
      return NextResponse.json(
        { success: false, message: "Notice ID is required." },
        { status: 400 }
      );
    }

    const notice = await prisma.notice.findUnique({
      where: { id: id.trim() },
    });

    if (!notice) {
      return NextResponse.json(
        { success: false, message: "Notice circular not found." },
        { status: 404 }
      );
    }

    const timestamp = notice.date ? new Date(notice.date).toISOString() : new Date().toISOString();
    const normalized = {
      ...notice,
      content: notice.description,
      attachmentUrl: notice.fileUrl,
      publishedAt: timestamp,
      author: {
        fullName: "Office of the Registrar",
        designation: "Administrative Gazette Registry",
        role: "REGISTRAR",
      },
    };

    return NextResponse.json({
      success: true,
      data: normalized,
      notice: normalized,
    });
  } catch (error) {
    console.error("Failed to fetch notice by ID:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}

// 2. Update Notice (PATCH)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getStaffSession(request);
    if (!session || !AUTHORIZED_ROLES.includes(session.role)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Insufficient administrative privileges." },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!id?.trim()) {
      return NextResponse.json(
        { success: false, message: "Notice ID is required." },
        { status: 400 }
      );
    }

    const existing = await prisma.notice.findUnique({
      where: { id: id.trim() },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Notice circular not found." },
        { status: 404 }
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

    const dataToUpdate: Record<string, any> = {};

    if (title !== undefined) {
      const cleanTitle = String(title).trim();
      if (!cleanTitle) {
        return NextResponse.json(
          { success: false, message: "Notice title cannot be empty." },
          { status: 400 }
        );
      }
      dataToUpdate.title = cleanTitle;
    }

    const resolvedDesc = description !== undefined ? description : content;
    if (resolvedDesc !== undefined) {
      const cleanDesc = String(resolvedDesc).trim();
      if (!cleanDesc) {
        return NextResponse.json(
          { success: false, message: "Notice description cannot be empty." },
          { status: 400 }
        );
      }
      dataToUpdate.description = cleanDesc;
    }

    if (category !== undefined) {
      const cleanCategory = String(category).trim().toUpperCase();
      if (!cleanCategory) {
        return NextResponse.json(
          { success: false, message: "Notice category cannot be empty." },
          { status: 400 }
        );
      }
      dataToUpdate.category = cleanCategory;
    }

    if (isImportant !== undefined) {
      dataToUpdate.isImportant = Boolean(isImportant);
    }

    const resolvedFile = fileUrl !== undefined ? fileUrl : attachmentUrl;
    if (resolvedFile !== undefined) {
      dataToUpdate.fileUrl = resolvedFile ? String(resolvedFile).trim() : null;
    }

    if (fileType !== undefined) {
      dataToUpdate.fileType = fileType ? String(fileType).trim() : null;
    }

    const updated = await prisma.notice.update({
      where: { id: id.trim() },
      data: dataToUpdate,
    });

    revalidatePath("/notices");
    revalidatePath("/student/notices");
    revalidatePath("/staff/registrar/notices");

    const timestamp = updated.date ? new Date(updated.date).toISOString() : new Date().toISOString();
    const normalized = {
      ...updated,
      content: updated.description,
      attachmentUrl: updated.fileUrl,
      publishedAt: timestamp,
    };

    return NextResponse.json({
      success: true,
      message: "Notice circular updated successfully.",
      data: normalized,
      notice: normalized,
    });
  } catch (error) {
    console.error("Failed to update notice:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}

// 3. Delete Notice (DELETE)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getStaffSession(request);
    if (!session || !AUTHORIZED_ROLES.includes(session.role)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Insufficient administrative privileges." },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!id?.trim()) {
      return NextResponse.json(
        { success: false, message: "Notice ID is required." },
        { status: 400 }
      );
    }

    const existingNotice = await prisma.notice.findUnique({
      where: { id: id.trim() },
      select: { id: true },
    });

    if (!existingNotice) {
      return NextResponse.json(
        { success: false, message: "Notice circular not found." },
        { status: 404 }
      );
    }

    await prisma.notice.delete({
      where: { id: id.trim() },
    });

    revalidatePath("/notices");
    revalidatePath("/student/notices");
    revalidatePath("/staff/registrar/notices");

    return NextResponse.json({
      success: true,
      message: "Notice circular deleted successfully.",
    });
  } catch (error) {
    console.error("Failed to delete notice:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}