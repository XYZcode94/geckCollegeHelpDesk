import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.notice.delete({
      where: { id },
    });

    return NextResponse.json(
      { success: true, message: "Notice deleted successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to delete notice:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}