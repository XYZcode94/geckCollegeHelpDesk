import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["REGISTRAR", "DEAN", "CLERK", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const notices = await prisma.notice.findMany({
      orderBy: { date: "desc" },
    });

    return NextResponse.json({ success: true, data: notices });
  } catch (error) {
    console.error("Registrar Notices GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["REGISTRAR", "DEAN", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { title, description, category, isImportant, fileUrl, fileType } = body;

    if (!title || !description) {
      return NextResponse.json(
        { success: false, message: "Title and description are required." },
        { status: 400 }
      );
    }

    const notice = await prisma.notice.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        category: category || "Administrative",
        isImportant: Boolean(isImportant),
        fileUrl: fileUrl || null,
        fileType: fileType || null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Notice broadcasted successfully.",
      data: notice,
    });
  } catch (error) {
    console.error("Registrar Notice POST Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["REGISTRAR", "DEAN", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const noticeId = searchParams.get("id");

    if (!noticeId) {
      return NextResponse.json({ success: false, message: "Notice ID is required." }, { status: 400 });
    }

    await prisma.notice.delete({
      where: { id: noticeId },
    });

    return NextResponse.json({
      success: true,
      message: "Notice deleted successfully.",
    });
  } catch (error) {
    console.error("Registrar Notice DELETE Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}