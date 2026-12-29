import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAuthorizedStaff } from "@/lib/authorization";
import { isSafeAssetUrl } from "@/lib/studentRegistration";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }
    if (!auth.permissions.includes("notices.publish")) {
      return NextResponse.json(
        { success: false, message: "Forbidden: You do not have permission to publish notices." },
        { status: 403 }
      );
    }

    const { title, category, content, description, fileUrl, fileType, isImportant } = await req.json();

    const noticeDesc = (description || content)?.trim();

    if (!title?.trim() || !noticeDesc) {
      return NextResponse.json(
        { success: false, message: "Title and content/description are required." },
        { status: 400 }
      );
    }

    const cleanFileUrl = fileUrl ? String(fileUrl).trim() : null;
    if (cleanFileUrl && !isSafeAssetUrl(cleanFileUrl)) {
      return NextResponse.json(
        { success: false, message: "Invalid attachment URL." },
        { status: 400 }
      );
    }

    const notice = await prisma.notice.create({
      data: {
        title: title.trim(),
        category: (category || "Administrative").trim(),
        description: noticeDesc,
        isImportant: Boolean(isImportant),
        fileUrl: cleanFileUrl,
        fileType: fileType ? String(fileType).trim() : null,
        date: new Date(),
      },
    });

    revalidatePath("/notices");
    revalidatePath("/student/notices");
    revalidatePath("/staff/dashboard");
    revalidatePath("/staff/registrar/notices");
    revalidatePath("/");

    return NextResponse.json({ success: true, notice });
  } catch (error) {
    console.error("Create Notice Error:", error);
    return NextResponse.json({ success: false, message: "Failed to publish notice." }, { status: 500 });
  }
}