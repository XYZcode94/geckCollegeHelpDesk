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
  "https://pzkl0el2nwtlrzyu.public.blob.vercel-storage.com/geck-app/GECK-College-Helpdesk-v1.11.0.apk";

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
  const version = env.ANDROID_APP_VERSION?.trim() || "1.11.0";

  return {
    appName: env.ANDROID_APP_NAME?.trim() || "GECK College Helpdesk",
    packageName: env.ANDROID_APP_PACKAGE?.trim() || "in.ac.geckishanganj.helpdesk",
    version,
    versionCode: env.ANDROID_APP_VERSION_CODE?.trim() || "201",
    releaseDate: env.ANDROID_APP_RELEASE_DATE?.trim() || "2026-12-29",
    fileSizeDisplay: env.ANDROID_APP_FILE_SIZE?.trim() || "30.55 MB",
    sha256:
      env.ANDROID_APP_SHA256?.trim() ||
      "49a7f85bfa9c4acb27e73eb51900fd97c05291d1f1541b1b3b9bcee0a6266416",
    minAndroid: env.ANDROID_APP_MIN_VERSION?.trim() || "Android 7.0+ (API 24)",
    apkUrl,
    downloadFileName: `GECK-College-Helpdesk-v${version.replace(/[^0-9a-zA-Z._-]/g, "")}.apk`,
    blobPrefix: ANDROID_BLOB_PREFIX,
    releaseNotes: [
      "Added project-wide 3-tier success feedback & celebration animations (subtle checkmark toasts, confetti cards for complaints/feedback, and a full-screen welcome seal on student registration) with reduced-motion support.",
      "Redesigned My Student Profile with keyboard-safe edit sheets, student pincode support, Campus House selection, verified scalloped blue tick, dynamic QR student ID card, and upgraded App Settings (text size, local notification categories, cache/download manager).",
      "Fixed critical stability issues: resolved AuthContext hydration loop, Account tab hook order crash, Home avatar URL resolution, ticket sharing, and centralized grievance filing with deterministic Webmaster fallback routing.",
    ],
  };
}
