import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isDatabaseConfigured } from "@/lib/prisma";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import {
  VISITOR_COOKIE_NAME,
  getUniqueVisitorStats,
  getVisitorCookieOptions,
  isLikelyAutomatedBot,
  recordUniqueVisit,
} from "@/lib/visitorCounter";

export const dynamic = "force-dynamic";

/**
 * GET /api/analytics/visitor
 * Read-only public aggregate statistics. NEVER writes or creates visitor records.
 */
export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        success: false,
        unavailable: true,
        message: "Visitor statistics are temporarily unavailable.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const stats = await getUniqueVisitorStats();
    return NextResponse.json(
      { success: true, data: stats },
      {
        headers: {
          "Cache-Control": "public, max-age=15, stale-while-revalidate=30",
        },
      }
    );
  } catch {
    console.error("[visitor-counter] Failed to read aggregate visitor stats.");
    return NextResponse.json(
      {
        success: false,
        unavailable: true,
        message: "Visitor statistics are temporarily unavailable.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}

/**
 * POST /api/analytics/visitor
 * Idempotently records one anonymous unique browser visitor and one daily visit (Asia/Kolkata).
 * Uses SHA-256 hashed first-party cookie identity — no IP addresses or fingerprinting stored.
 */
export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        success: false,
        unavailable: true,
        message: "Visitor tracking is temporarily unavailable.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Validate optional request body: reject malformed JSON or oversized payloads
  const contentLengthHeader = request.headers.get("content-length");
  const contentLength = contentLengthHeader ? Number(contentLengthHeader) : 0;
  if (Number.isFinite(contentLength) && contentLength > 1024) {
    return NextResponse.json(
      { success: false, message: "Request payload too large." },
      { status: 413 }
    );
  }

  const contentType = (request.headers.get("content-type") || "").toLowerCase();
  if (contentLength > 0) {
    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        { success: false, message: "Unsupported content type." },
        { status: 415 }
      );
    }
    try {
      await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }
  }

  const rateLimit = await enforceRateLimit("visitorTrackIp", getClientIp(request));
  if (!rateLimit.success) {
    return rateLimitResponse(rateLimit, "Too many visitor tracking requests.");
  }

  const skipWrite = isLikelyAutomatedBot(request.headers.get("user-agent"));

  try {
    const cookieStore = await cookies();
    const rawCookie = cookieStore.get(VISITOR_COOKIE_NAME)?.value;

    const result = await recordUniqueVisit({
      rawCookieValue: rawCookie,
      skipWrite,
    });

    const response = NextResponse.json(
      { success: true, data: result.stats },
      { headers: { "Cache-Control": "no-store" } }
    );

    if (result.shouldSetCookie) {
      response.cookies.set(
        VISITOR_COOKIE_NAME,
        result.visitorId,
        getVisitorCookieOptions()
      );
    }

    return response;
  } catch {
    console.error("[visitor-counter] Failed to record unique visit.");
    return NextResponse.json(
      {
        success: false,
        unavailable: true,
        message: "Visitor tracking is temporarily unavailable.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
