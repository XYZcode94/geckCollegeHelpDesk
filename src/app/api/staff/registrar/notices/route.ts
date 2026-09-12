import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export const dynamic = "force-dynamic";

const ALLOWED_VIEW_ROLES = ["REGISTRAR", "DEAN", "CLERK", "ADMIN", "WEBMASTER", "SUPER_ADMIN"];
const ALLOWED_MUTATE_ROLES = ["REGISTRAR", "DEAN", "ADMIN", "WEBMASTER", "SUPER_ADMIN"];

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_VIEW_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const notices = await prisma.notice.findMany({
      orderBy: [
        { isImportant: "desc" },
        { date: "desc" },
        { id: "desc" },
      ],
    });

    return NextResponse.json({ success: true, data: notices }, { status: 200 });
  } catch (error) {
    console.error("Registrar Notices GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_MUTATE_ROLES.includes(auth.session.role)) {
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

    const notice = await prisma.notice.create({
      data: {
        title: String(title).trim(),
        description: String(description).trim(),
        category: category ? String(category).trim().toUpperCase() : "ADMINISTRATIVE",
        isImportant: Boolean(isImportant),
        fileUrl: fileUrl ? String(fileUrl).trim() : null,
        fileType: fileType ? String(fileType).trim() : null,
      },
    });

    // Revalidate public landing and notices pages so ticker refreshes immediately
    revalidatePath("/");
    revalidatePath("/notices");

    return NextResponse.json(
      {
        success: true,
        message: "Notice broadcasted successfully.",
        data: notice,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registrar Notice POST Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_MUTATE_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const noticeId = searchParams.get("id");

    if (!noticeId) {
      return NextResponse.json({ success: false, message: "Notice ID is required." }, { status: 400 });
    }

    const existingNotice = await prisma.notice.findUnique({
      where: { id: noticeId },
      select: { id: true },
    });

    if (!existingNotice) {
      return NextResponse.json({ success: false, message: "Notice not found." }, { status: 404 });
    }

    await prisma.notice.delete({
      where: { id: noticeId },
    });

    // Revalidate public caches
    revalidatePath("/");
    revalidatePath("/notices");

    return NextResponse.json(
      {
        success: true,
        message: "Notice deleted successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Registrar Notice DELETE Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}