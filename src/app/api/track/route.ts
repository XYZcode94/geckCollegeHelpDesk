import { NextResponse } from "next/server";
import prisma, { isDatabaseConfigured } from "@/lib/prisma";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      success: false,
      unavailable: true,
      message: "Database not configured.",
    });
  }

  try {
    const track = await prisma.siteAnalytics.findUnique({
      where: { id: "global_tracker" },
      select: { count: true },
    });

    return NextResponse.json({
      success: true,
      data: { count: track?.count ?? 0 },
    });
  } catch (error) {
    console.error("Failed to read visit count:", error);
    return NextResponse.json(
      { success: false, message: "Failed to read visit count" },
      { status: 500 },
    );
  }
}

export async function POST() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      success: false,
      unavailable: true,
      message: "Database not configured.",
    });
  }

  try {
    const updatedTrack = await prisma.siteAnalytics.upsert({
      where: { id: "global_tracker" },
      update: { count: { increment: 1 } },
      create: { id: "global_tracker", count: 1 },
    });

    return NextResponse.json({
      success: true,
      data: { count: updatedTrack.count },
    });
  } catch (error) {
    console.error("Failed to update visit count:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update visit count" },
      { status: 500 },
    );
  }
}
