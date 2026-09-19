// src/app/api/campus/hostels/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [hostels, details] = await Promise.all([
      prisma.hostel.findMany({
        orderBy: [{ gender: "asc" }, { code: "asc" }],
      }),
      prisma.hostelFacilityDetail.findMany(),
    ]);

    const detailsMap = new Map(details.map((d) => [d.hostelCode, d]));

    const combined = hostels.map((h) => {
      const detail = detailsMap.get(h.code);
      return {
        code: h.code,
        name: h.name,
        gender: h.gender, // "MALE" | "FEMALE"
        capacity: h.capacity,
        wardenName: h.wardenName,
        overview: detail?.overview || "Modern on-campus residential accommodation.",
        amenities: detail?.amenities || "",
        roomTypes: detail?.roomTypes || "Single, Double, Triple Occupancy",
        feeStructure: detail?.feeStructure || "Contact administration",
        ruleBookUrl: detail?.ruleBookUrl || null,
        images: detail?.images || [],
        updatedAt: detail?.updatedAt || h.updatedAt,
      };
    });

    return NextResponse.json({ success: true, hostels: combined }, { status: 200 });
  } catch (error) {
    console.error("Public Hostels API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch hostel details." },
      { status: 500 }
    );
  }
}