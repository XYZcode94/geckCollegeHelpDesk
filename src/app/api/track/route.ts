import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    // Upsert ensures the record is created if it doesn't exist, and incremented if it does
    const updatedTrack = await prisma.siteAnalytics.upsert({
      where: { id: "global_tracker" },
      update: { count: { increment: 1 } },
      create: { id: "global_tracker", count: 1 },
    });

    return NextResponse.json({
      success: true,
      data: updatedTrack,
      message: "Increased count successfully"
    }, { status: 200 });

  } catch (error) {
    console.error("Failed to update track:", error);
    return NextResponse.json({ success: false, message: "Failed to update visit count" }, { status: 500 });
  }
}