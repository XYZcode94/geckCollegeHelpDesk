import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { createPageMetadata, absoluteUrl } from "@/lib/seo";
import { getAndroidAppConfig } from "@/lib/androidAppConfig";
import { generateDownloadQrSvg } from "@/lib/qrGenerator";
import AndroidDownloadClient from "@/components/download/AndroidDownloadClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  path: "/download",
  title: "Download Android App | GECK College Helpdesk",
  description:
    "Download the official GECK College Helpdesk signed Android APK for notices, BEU exam results, academic resources, grievance tracking, and campus services.",
  keywords: [
    "GECK Android App",
    "GEC Kishanganj APK Download",
    "GECK College Helpdesk App",
  ],
});

function formatBytesToMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default async function DownloadAndroidAppPage() {
  const baseConfig = getAndroidAppConfig();

  // Compute actual file size if serving locally from public/downloads and no explicit env override was provided
  let fileSizeDisplay = baseConfig.fileSizeDisplay;
  if (!process.env.ANDROID_APP_FILE_SIZE && baseConfig.apkUrl.startsWith("/downloads/")) {
    try {
      const localFile = path.join(process.cwd(), "public", baseConfig.apkUrl.replace(/^\/+/, ""));
      if (fs.existsSync(localFile)) {
        fileSizeDisplay = formatBytesToMb(fs.statSync(localFile).size);
      }
    } catch {
      // Fallback cleanly to configured size string
    }
  }

  let initialDownloadCount = 0;
  try {
    const row = await prisma.siteAnalytics.findUnique({
      where: { id: "android_app_downloads" },
      select: { count: true },
    });
    initialDownloadCount = row?.count ?? 0;
  } catch {
    initialDownloadCount = 0;
  }

  const downloadPageUrl = absoluteUrl("/download");
  const qrSvg = await generateDownloadQrSvg(downloadPageUrl);

  return (
    <AndroidDownloadClient
      config={{ ...baseConfig, fileSizeDisplay }}
      qrSvg={qrSvg}
      initialDownloadCount={initialDownloadCount}
      downloadPageUrl={downloadPageUrl}
    />
  );
}
