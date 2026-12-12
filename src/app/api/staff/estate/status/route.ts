import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PATCH(request: Request) {
  try {
    const session = await getStaffSession(request);

    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const { facilityId, status, currentDetail } = await request.json();

    const updated = await prisma.campusStatus.update({
      where: { facilityId },
      data: {
        status,
        ...(currentDetail ? { currentDetail } : {}),
      },
    });

    return NextResponse.json({ success: true, facility: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}