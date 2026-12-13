import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { resolveAndroidReleaseMetadata } from "@/lib/vercelBlobRelease";

const DOWNLOAD_COUNTER_ID = "android_app_downloads";

export async function GET(request: Request) {
  const config = await resolveAndroidReleaseMetadata();
  const url = new URL(request.url);
  const track = url.searchParams.get("track") !== "0";

  if (track) {
    // Non-blocking aggregate count increment (no PII logged)
    prisma.siteAnalytics
      .upsert({
        where: { id: DOWNLOAD_COUNTER_ID },
        update: { count: { increment: 1 } },
        create: { id: DOWNLOAD_COUNTER_ID, count: 1 },
      })
      .catch(() => {});
  }

  return NextResponse.redirect(config.apkUrl, {
    status: 307,
    headers: {
      "Cache-Control": "no-store, must-revalidate",
    },
  });
}
