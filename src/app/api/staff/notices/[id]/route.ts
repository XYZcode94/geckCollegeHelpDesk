import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAuthorizedStaff } from "@/lib/authorization";
import prisma from "@/lib/prisma";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }
    if (!auth.permissions.includes("notices.delete")) {
      return NextResponse.json(
        { success: false, message: "Forbidden: You do not have permission to delete notices." },
        { status: 403 }
      );
    }

    const { id } = await params;
    await prisma.notice.delete({ where: { id } });

    revalidatePath("/staff/dashboard");
    revalidatePath("/notices");
    revalidatePath("/");

    return NextResponse.json({ success: true, message: "Notice deleted." });
  } catch (error) {
    console.error("Delete Notice Error:", error);
    return NextResponse.json({ success: false, message: "Failed to delete notice." }, { status: 500 });
  }
}