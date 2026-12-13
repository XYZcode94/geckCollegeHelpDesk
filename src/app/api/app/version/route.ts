import { NextResponse } from "next/server";
import { resolveAndroidReleaseMetadata } from "@/lib/vercelBlobRelease";

export const dynamic = "force-dynamic";

/**
 * Public Android release metadata endpoint used by installed mobile clients
 * to check for newer signed APK releases hosted in Vercel Blob.
 */
export async function GET() {
  const config = await resolveAndroidReleaseMetadata();
  const numericCode = Number.parseInt(config.versionCode, 10);

  return NextResponse.json(
    {
      success: true,
      appName: config.appName,
      packageName: config.packageName,
      version: config.version,
      versionCode: Number.isFinite(numericCode) ? numericCode : 1,
      releaseDate: config.releaseDate,
      fileSizeDisplay: config.fileSizeDisplay,
      sha256: config.sha256,
      minAndroid: config.minAndroid,
      apkUrl: config.apkUrl,
      downloadFileName: config.downloadFileName,
      downloadUrl: "/api/app/apk",
      downloadPagePath: "/download",
      releaseNotes: config.releaseNotes,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, must-revalidate",
      },
    }
  );
}
