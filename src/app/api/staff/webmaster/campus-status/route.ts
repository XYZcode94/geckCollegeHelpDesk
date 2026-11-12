import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { normalizeCampusDestination } from "@/lib/campusStatus";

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

    const body: unknown = await req.json();

    if (
      !body ||
      typeof body !== "object" ||
      !("items" in body) ||
      !Array.isArray(body.items)
    ) {
      return NextResponse.json({ success: false, message: "Invalid payload format" }, { status: 400 });
    }

    const itemsToSave: Array<{
      id: string;
      facilityName: string;
      currentDetail: string;
      status: string;
      route: string;
      order: number;
    }> = [];
    const usedIds = new Set<string>();

    for (const [index, rawItem] of body.items.entries()) {
      if (!rawItem || typeof rawItem !== "object" || Array.isArray(rawItem)) {
        return NextResponse.json(
          { success: false, message: `Invalid status strip at position ${index + 1}` },
          { status: 400 },
        );
      }

      const item = rawItem as Record<string, unknown>;
      const rawId = typeof item.id === "string" ? item.id.trim() : "";
      const id = (rawId || `strip-${Date.now()}-${index}`)
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "-")
        .slice(0, 100);
      const route = normalizeCampusDestination(item.route);

      if (!id || usedIds.has(id)) {
        return NextResponse.json(
          { success: false, message: `Status strip ${index + 1} has an invalid or duplicate ID` },
          { status: 400 },
        );
      }
      if (!route) {
        return NextResponse.json(
          {
            success: false,
            message: `Status strip ${index + 1} must use a valid internal route beginning with /`,
          },
          { status: 400 },
        );
      }

      usedIds.add(id);
      itemsToSave.push({
        id,
        facilityName:
          typeof item.facilityName === "string" && item.facilityName.trim()
            ? item.facilityName.trim()
            : "Facility",
        currentDetail:
          typeof item.currentDetail === "string" && item.currentDetail.trim()
            ? item.currentDetail.trim()
            : "Operational",
        status:
          typeof item.status === "string" && item.status.trim()
            ? item.status.trim()
            : "Active",
        route,
        order: index + 1,
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.campusFacilityStatus.deleteMany({});

      for (const item of itemsToSave) {
        await tx.campusFacilityStatus.create({
          data: item,
        });
      }
    });

    return NextResponse.json({ success: true, message: "Campus operations updated successfully" });
  } catch (error) {
    console.error("Campus Status PUT Error:", error);
    return NextResponse.json({ success: false, message: "Failed to update live status" }, { status: 500 });
  }
}