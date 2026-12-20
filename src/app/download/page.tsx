import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { createPageMetadata, absoluteUrl } from "@/lib/seo";
import { generateDownloadQrSvg } from "@/lib/qrGenerator";
import { resolveAndroidReleaseMetadata } from "@/lib/vercelBlobRelease";
import AndroidDownloadClient from "@/components/download/AndroidDownloadClient";
import BackToHome from "@/components/navigation/BackToHome";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  path: "/download",
  title: "Download Android App | GECK College Helpdesk",
  description:
    "Download the official GECK College Helpdesk signed Android APK from Vercel Blob CDN for notices, BEU exam results, academic resources, grievance tracking, and campus services.",
  keywords: [
    "GECK Android App",
    "GEC Kishanganj APK Download",
    "GECK College Helpdesk App",
  ],
});

export default async function DownloadAndroidAppPage() {
  const config = await resolveAndroidReleaseMetadata();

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
    <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
      <BackToHome className="mb-0" currentPage="Android App" />
      <AndroidDownloadClient
        config={config}
        qrSvg={qrSvg}
        initialDownloadCount={initialDownloadCount}
        downloadPageUrl={downloadPageUrl}
      />
    </div>
  );
}
