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
  releaseNotes: string[];
}

const DEFAULT_APK_PATH = "/downloads/GECK-College-Helpdesk.apk";

export function isValidApkUrl(rawUrl: string | undefined | null): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (/^(javascript|data|vbscript|file|intent):/i.test(trimmed)) return false;
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function getAndroidAppConfig(
  env: Record<string, string | undefined> = process.env
): AndroidAppConfig {
  const configuredUrl =
    env.ANDROID_APK_URL?.trim() ||
    env.NEXT_PUBLIC_ANDROID_APK_URL?.trim() ||
    DEFAULT_APK_PATH;

  const apkUrl = isValidApkUrl(configuredUrl) ? configuredUrl : DEFAULT_APK_PATH;
  const version = env.ANDROID_APP_VERSION?.trim() || "1.0.0";

  return {
    appName: env.ANDROID_APP_NAME?.trim() || "GECK College Helpdesk",
    packageName: env.ANDROID_APP_PACKAGE?.trim() || "in.ac.geckishanganj.helpdesk",
    version,
    versionCode: env.ANDROID_APP_VERSION_CODE?.trim() || "1",
    releaseDate: env.ANDROID_APP_RELEASE_DATE?.trim() || "2026-12-13",
    fileSizeDisplay: env.ANDROID_APP_FILE_SIZE?.trim() || "54.37 MB",
    sha256:
      env.ANDROID_APP_SHA256?.trim() ||
      "5a05e614c9663ee064bd58eb2024b8e3ca38a65ba6770e5990004b713bc96c09",
    minAndroid: env.ANDROID_APP_MIN_VERSION?.trim() || "Android 7.0+ (API 24)",
    apkUrl,
    downloadFileName: `GECK-College-Helpdesk-v${version.replace(/[^0-9a-zA-Z._-]/g, "")}.apk`,
    releaseNotes: [
      "Native Material-inspired student companion connected live to GEC Kishanganj backend.",
      "Direct access to official circulars, BEU exam results, syllabus & PYQs, and class timetables.",
      "Submit & track routed grievances with camera/gallery/PDF evidence attachments.",
      "Admission helpdesk with downloadable forms, 4-tier fee structure, and SBI bank details.",
      "Hardware Back navigation, offline resilience banners, Light/Dark themes & instant alerts.",
    ],
  };
}
