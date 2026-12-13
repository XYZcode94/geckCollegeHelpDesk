import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

const DOWNLOAD_COUNTER_ID = "android_app_downloads";

export async function GET() {
  try {
    const track = await prisma.siteAnalytics.findUnique({
      where: { id: DOWNLOAD_COUNTER_ID },
      select: { count: true },
    });

    return NextResponse.json({
      success: true,
      count: track?.count ?? 0,
    });
  } catch (error) {
    console.error("Failed to read Android download counter:", error);
    return NextResponse.json(
      { success: false, count: 0 },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    // Privacy-preserving aggregate click counter: stores zero PII, IP, cookies, or UA data.
    const updated = await prisma.siteAnalytics.upsert({
      where: { id: DOWNLOAD_COUNTER_ID },
      update: { count: { increment: 1 } },
      create: { id: DOWNLOAD_COUNTER_ID, count: 1 },
    });

    return NextResponse.json({
      success: true,
      count: updated.count,
    });
  } catch (error) {
    console.error("Failed to increment Android download counter:", error);
    return NextResponse.json(
      { success: false, message: "Counter unavailable" },
      { status: 500 }
    );
  }
}
