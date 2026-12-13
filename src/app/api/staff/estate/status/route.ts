import { NextResponse } from "next/server";
import { getAuthorizedStaff } from "@/lib/authorization";
import { getStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = ["STAFF", "LAB_ASSISTANT", "WEBMASTER", "ADMIN", "SUPER_ADMIN"];

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const facilities = await prisma.campusStatus.findMany({
      orderBy: { facilityName: "asc" },
    });

    return NextResponse.json({ success: true, data: facilities });
  } catch (error) {
    console.error("Estate Status GET Error:", error);
    return NextResponse.json({ success: false, message: "Failed to load campus facilities." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const fallbackSession = auth ? auth.session : await getStaffSession(request);

    if (!fallbackSession || !ALLOWED_ROLES.includes(fallbackSession.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const { facilityId, status, currentDetail } = await request.json();

    if (!facilityId || !status) {
      return NextResponse.json(
        { success: false, message: "facilityId and status are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.campusStatus.update({
      where: { facilityId },
      data: {
        status,
        ...(currentDetail !== undefined ? { currentDetail } : {}),
      },
    });

    return NextResponse.json({ success: true, facility: updated });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to update facility status.";
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
