import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("staff_session")?.value;
    const session = await verifyStaffSession(token);

    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const { title, category, content, description, fileUrl, fileType, isImportant } = await req.json();

    const noticeDesc = (description || content)?.trim();

    if (!title?.trim() || !noticeDesc) {
      return NextResponse.json(
        { success: false, message: "Title and content/description are required." },
        { status: 400 }
      );
    }

    const notice = await prisma.notice.create({
      data: {
        title: title.trim(),
        category: (category || "Administrative").trim(),
        description: noticeDesc,
        isImportant: Boolean(isImportant),
        fileUrl: fileUrl ? String(fileUrl).trim() : null,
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
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}