import { NextResponse } from "next/server";
import prisma, { isDatabaseConfigured } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * Legacy session-based visit counter endpoint.
 * Preserved read-only for historical reference of `global_tracker`.
 * These counts are legacy session-based visits, NOT verified unique visitors.
 * New public traffic must use `/api/analytics/visitor`.
 */
export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        success: false,
        unavailable: true,
        message: "Database not configured.",
      },
      { status: 503 }
    );
  }

  try {
    const track = await prisma.siteAnalytics.findUnique({
      where: { id: "global_tracker" },
      select: { count: true },
    });

    return NextResponse.json(
      {
        success: true,
        legacy: true,
        data: { count: track?.count ?? 0 },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    console.error("[legacy-track] Failed to read legacy visit count.");
    return NextResponse.json(
      { success: false, message: "Failed to read legacy visit count." },
      { status: 500 }
    );
  }
}

/**
 * Legacy POST increments are permanently disabled to prevent unrestricted inflation
 * of the preserved `global_tracker` historical record.
 */
export async function POST() {
  return NextResponse.json(
    {
      success: false,
      legacy: true,
      message: "Legacy visit tracking is disabled. Use POST /api/analytics/visitor.",
    },
    { status: 410, headers: { "Cache-Control": "no-store" } }
  );
}
