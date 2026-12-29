import { list } from "@vercel/blob";
import {
  ANDROID_BLOB_PREFIX,
  compareSemver,
  extractVersionFromPathname,
  formatBytesToMb,
  getAndroidAppConfig,
  isValidApkUrl,
  versionToCode,
  type AndroidAppConfig,
} from "@/lib/androidAppConfig";

export interface BlobObjectSummary {
  url: string;
  pathname: string;
  size: number;
  uploadedAt: Date | string;
}

export function selectLatestApkBlob(
  blobs: BlobObjectSummary[],
  baseConfig: AndroidAppConfig,
  env: Record<string, string | undefined> = process.env
): AndroidAppConfig {
  const apkBlobs = blobs
    .filter(
      (b) =>
        b.pathname.startsWith(ANDROID_BLOB_PREFIX) &&
        b.pathname.toLowerCase().endsWith(".apk") &&
        isValidApkUrl(b.url)
    )
    .sort((a, b) => {
      const va = extractVersionFromPathname(a.pathname);
      const vb = extractVersionFromPathname(b.pathname);
      if (va && vb) {
        const cmp = compareSemver(vb, va);
        if (cmp !== 0) return cmp;
      }
      return (
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );
    });

  const latest = apkBlobs[0];
  if (!latest) return baseConfig;

  const explicitUrl = env.ANDROID_APK_URL?.trim();
  const useExplicitUrl = Boolean(explicitUrl && isValidApkUrl(explicitUrl));
  const inferredVersion = extractVersionFromPathname(latest.pathname);
  const version =
    env.ANDROID_APP_VERSION?.trim() || inferredVersion || baseConfig.version;
  const uploadedDate = new Date(latest.uploadedAt).toISOString().slice(0, 10);

  const versionCode =
    env.ANDROID_APP_VERSION_CODE?.trim() ||
    versionToCode(version, baseConfig.versionCode);

  return {
    ...baseConfig,
    version,
    versionCode,
    releaseDate: env.ANDROID_APP_RELEASE_DATE?.trim() || uploadedDate || baseConfig.releaseDate,
    fileSizeDisplay:
      env.ANDROID_APP_FILE_SIZE?.trim() || formatBytesToMb(latest.size),
    apkUrl: useExplicitUrl ? explicitUrl! : latest.url,
    downloadFileName: `GECK-College-Helpdesk-v${version.replace(/[^0-9a-zA-Z._-]/g, "")}.apk`,
  };
}

/**
 * Server-only Vercel Blob release resolver. Never imports or exposes
 * BLOB_READ_WRITE_TOKEN to any client bundle or serialized component props.
 */
export async function resolveAndroidReleaseMetadata(): Promise<AndroidAppConfig> {
  const baseConfig = getAndroidAppConfig();

  const hasBlobAuth = Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
      (process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID)
  );

  if (!hasBlobAuth) {
    return baseConfig;
  }

  try {
    const result = await list({ prefix: ANDROID_BLOB_PREFIX, limit: 25 });
    return selectLatestApkBlob(result.blobs, baseConfig);
  } catch {
    // Gracefully keep configured Vercel Blob release URL if list call is unavailable
    return baseConfig;
  }
}
