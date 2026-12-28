import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { formatApplicationStatusPayload } from "@/lib/applicationService";

export const dynamic = "force-dynamic";

/**
 * Secure application status lookup without granting an active Student login session.
 * Requires applicationRef + matching email (and optional password for full edit readiness).
 */
export async function POST(request: Request) {
  try {
    const ipLimit = await enforceRateLimit("loginIp", getClientIp(request));
    if (!ipLimit.success) {
      return rateLimitResponse(ipLimit, "Too many status check attempts. Please wait a moment.");
    }

    const body = await request.json().catch(() => null);
    const applicationRef = String(body?.applicationRef ?? "").trim().toUpperCase();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = typeof body?.password === "string" ? body.password : "";

    if (!applicationRef || !email) {
      return NextResponse.json(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: "Application Reference ID and Email Address are required.",
        },
        { status: 400 }
      );
    }

    const app = await prisma.pendingApplication.findFirst({
      where: {
        applicationRef,
        email,
      },
      include: {
        auditLogs: {
          orderBy: { createdAt: "desc" },
          take: 25,
        },
      },
    });

    if (!app) {
      return NextResponse.json(
        {
          success: false,
          code: "NOT_FOUND",
          message: "No matching application found for that Reference ID and Email.",
        },
        { status: 404 }
      );
    }

    // If a password was supplied, verify it before exposing editable personal fields
    if (password) {
      const ok = await bcrypt.compare(password, app.passwordHash);
      if (!ok) {
        return NextResponse.json(
          {
            success: false,
            code: "INVALID_CREDENTIALS",
            message: "Incorrect password for this application.",
          },
          { status: 401 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      application: formatApplicationStatusPayload(app),
    });
  } catch (error) {
    console.error("Application Status Lookup Error:", error);
    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_ERROR",
        message: "Unable to check application status right now.",
      },
      { status: 500 }
    );
  }
}
