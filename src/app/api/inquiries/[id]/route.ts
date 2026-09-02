import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !["PENDING", "RESOLVED"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid status provided." },
        { status: 400 }
      );
    }

    const updatedInquiry = await prisma.inquiry.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(
      { success: true, data: updatedInquiry },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to update inquiry:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.inquiry.delete({
      where: { id },
    });

    return NextResponse.json(
      { success: true, message: "Inquiry deleted successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to delete inquiry:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}