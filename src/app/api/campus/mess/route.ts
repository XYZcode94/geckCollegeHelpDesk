import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [menus, hostels] = await Promise.all([
      prisma.messMenu.findMany({
        orderBy: [{ hostelCode: "asc" }, { dayOfWeek: "asc" }],
      }),
      prisma.hostel.findMany({
        select: { code: true, name: true, gender: true },
        orderBy: { code: "asc" },
      }),
    ]);

    const hostelCodes = hostels.map((h) => h.code);
    const menuCodes = Array.from(new Set(menus.map((m) => m.hostelCode).filter(Boolean)));
    const availableCodes = hostelCodes.length > 0 ? hostelCodes : menuCodes;

    return NextResponse.json(
      {
        success: true,
        menus,
        hostels,
        availableCodes,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Public Mess API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch mess schedules." },
      { status: 500 }
    );
  }
}
