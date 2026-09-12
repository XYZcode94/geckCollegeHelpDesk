import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

const ALLOWED_ROLES = ["LAB_ASSISTANT", "ADMIN", "SUPER_ADMIN"];

export async function PUT(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { facilityId, status, currentDetail } = body;

    if (!facilityId?.trim() || !status?.trim()) {
      return NextResponse.json(
        { success: false, message: "Facility ID and status are required." },
        { status: 400 }
      );
    }

    const cleanFacilityId = String(facilityId).trim();

    // Verify facility exists before mutation
    const existingFacility = await prisma.campusStatus.findUnique({
      where: { facilityId: cleanFacilityId },
      select: { id: true, facilityName: true },
    });

    if (!existingFacility) {
      return NextResponse.json(
        { success: false, message: `Campus facility with ID '${cleanFacilityId}' not found.` },
        { status: 404 }
      );
    }

    const updated = await prisma.campusStatus.update({
      where: { facilityId: cleanFacilityId },
      data: {
        status: String(status).trim(),
        currentDetail: currentDetail !== undefined ? String(currentDetail).trim() : undefined,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Operational status for ${existingFacility.facilityName} updated successfully.`,
      data: updated,
    });
  } catch (error) {
    console.error("Lab Status Update Error:", error);
    return NextResponse.json({ success: false, message: "Failed to update lab status." }, { status: 500 });
  }
}