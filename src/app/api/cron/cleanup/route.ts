import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import prisma from "@/lib/prisma";
import { cleanupExpiredPhoneVerificationTokens } from "@/lib/whatsappOtp";

export const dynamic = "force-dynamic";

function isAuthorizedCron(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const authHeader = request.headers.get("authorization") || "";
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(authHeader);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  try {
    const deletedCount = await cleanupExpiredPhoneVerificationTokens(prisma);
    return NextResponse.json({
      success: true,
      deletedExpiredPhoneTokens: deletedCount,
      executedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error(
      "[Cron Cleanup Error]:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { success: false, message: "Cleanup job failed." },
      { status: 500 }
    );
  }
}
