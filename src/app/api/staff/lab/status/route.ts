import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function PUT(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || (auth.session.role !== "LAB_ASSISTANT" && auth.session.role !== "ADMIN")) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { facilityId, status, currentDetail } = body;

    if (!facilityId || !status) {
      return NextResponse.json(
        { success: false, message: "Facility ID and status are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.campusStatus.update({
      where: { facilityId },
      data: {
        status,
        currentDetail: currentDetail !== undefined ? String(currentDetail).trim() : undefined,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Lab operational status updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Lab Status Update Error:", error);
    return NextResponse.json({ success: false, message: "Failed to update lab status." }, { status: 500 });
  }
}