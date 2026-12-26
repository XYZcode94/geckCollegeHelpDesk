export interface AndroidAppConfig {
  appName: string;
  packageName: string;
  version: string;
  versionCode: string;
  releaseDate: string;
  fileSizeDisplay: string;
  sha256: string;
  minAndroid: string;
  apkUrl: string;
  downloadFileName: string;
  blobPrefix: string;
  releaseNotes: string[];
}

export const ANDROID_BLOB_PREFIX = "geck-app/";
export const DEFAULT_BLOB_APK_URL =
  "https://pzkl0el2nwtlrzyu.public.blob.vercel-storage.com/geck-app/GECK-College-Helpdesk-v1.8.0.apk";

export function isValidApkUrl(rawUrl: string | undefined | null): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (/^(javascript|data|vbscript|file|intent):/i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function formatBytesToMb(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "54.37 MB";
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function extractVersionFromPathname(pathname: string): string | null {
  const match = pathname.match(/[-_]v?(\d+\.\d+\.\d+)\.apk$/i);
  return match ? match[1] : null;
}

export function compareSemver(a: string, b: string): number {
  const pa = a.split(".").map((n) => Number.parseInt(n.replace(/[^0-9].*$/, ""), 10) || 0);
  const pb = b.split(".").map((n) => Number.parseInt(n.replace(/[^0-9].*$/, ""), 10) || 0);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i += 1) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

export function versionToCode(version: string, fallback = "1"): string {
  const match = version.trim().match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!match) return fallback;
  const [, maj, min, pat] = match;
  if (maj === "1" && min === "0" && pat === "0") return "1";
  const code = Number(maj) * 100 + Number(min) * 10 + Number(pat);
  return Number.isFinite(code) && code > 0 ? String(code) : fallback;
}

export function getAndroidAppConfig(
  env: Record<string, string | undefined> = process.env
): AndroidAppConfig {
  const configuredUrl = env.ANDROID_APK_URL?.trim();
  const apkUrl = isValidApkUrl(configuredUrl)
    ? configuredUrl!
    : DEFAULT_BLOB_APK_URL;
  const version = env.ANDROID_APP_VERSION?.trim() || "1.8.0";

  return {
    appName: env.ANDROID_APP_NAME?.trim() || "GECK College Helpdesk",
    packageName: env.ANDROID_APP_PACKAGE?.trim() || "in.ac.geckishanganj.helpdesk",
    version,
    versionCode: env.ANDROID_APP_VERSION_CODE?.trim() || versionToCode(version, "180"),
    releaseDate: env.ANDROID_APP_RELEASE_DATE?.trim() || "2026-12-26",
    fileSizeDisplay: env.ANDROID_APP_FILE_SIZE?.trim() || "30.32 MB",
    sha256:
      env.ANDROID_APP_SHA256?.trim() ||
      "60e456829db7feeeacfcab7605130d2552d767cd1eaec18d4e2033f708f98449",
    minAndroid: env.ANDROID_APP_MIN_VERSION?.trim() || "Android 7.0+ (API 24)",
    apkUrl,
    downloadFileName: `GECK-College-Helpdesk-v${version.replace(/[^0-9a-zA-Z._-]/g, "")}.apk`,
    blobPrefix: ANDROID_BLOB_PREFIX,
    releaseNotes: [
      "Redesigned Home tab with Stitch UI: greeting row, Right Now dual bento card (Live/Upcoming/Past class + Mess Menu), 3-column action strip & Quick Utilities grid.",
      "Redesigned Academics tab with branch pill, Academic Status dual card, 2×2 tinted-border hero grid, PYQs section & full 12-item Academic Directory.",
      "Redesigned Services tab with Active Requests banner, grouped 2-column Helpdesk/Admission/Clubs cards, live recent tickets & Campus Facilities directory.",
      "Improved manual update check in Profile to accurately report connection errors instead of 'Up to Date' when offline.",
      "Full Active Devices & Logout from All Devices support for Student, Staff & Admin accounts.",
    ],
  };
}
