import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

const ALLOWED_ROLES = ["WEBMASTER", "ADMIN", "SUPER_ADMIN"];

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const items = await prisma.campusFacilityStatus.findMany({
      orderBy: { order: "asc" },
    });

    return NextResponse.json({ success: true, items });
  } catch (error) {
    console.error("Campus Status GET Error:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const { items } = body;

    if (!Array.isArray(items)) {
      return NextResponse.json({ success: false, message: "Invalid payload format" }, { status: 400 });
    }

    // Transactional wipe and recreate to respect additions and deletions cleanly
    await prisma.$transaction(async (tx) => {
      await tx.campusFacilityStatus.deleteMany({});

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const rawId = item.id?.trim() || `strip-${Date.now()}-${i}`;
        const sanitizedId = rawId.toLowerCase().replace(/[^a-z0-9_-]/g, "-");

        await tx.campusFacilityStatus.create({
          data: {
            id: sanitizedId,
            facilityName: item.facilityName?.trim() || "Facility",
            currentDetail: item.currentDetail?.trim() || "Operational",
            status: item.status?.trim() || "Active",
            route: item.route?.trim() || "/",
            order: i + 1,
          },
        });
      }
    });

    return NextResponse.json({ success: true, message: "Campus operations updated successfully" });
  } catch (error) {
    console.error("Campus Status PUT Error:", error);
    return NextResponse.json({ success: false, message: "Failed to update live status" }, { status: 500 });
  }
}