export const BANNER_DISMISSED_KEY = "geck_android_banner_dismissed_v1";
export const APP_INSTALLED_HINT_KEY = "geck_android_app_installed_v1";

interface RelatedAppEntry {
  id?: string;
  platform?: string;
  url?: string;
}

type NavigatorWithRelatedApps = Navigator & {
  getInstalledRelatedApps?: () => Promise<RelatedAppEntry[]>;
  standalone?: boolean;
};

export function isAndroidUserAgent(userAgent?: string): boolean {
  const ua = userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : "");
  return /Android/i.test(ua);
}

export function isBannerDismissed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(BANNER_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

export function dismissBannerPreference(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BANNER_DISMISSED_KEY, "1");
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function markAppInstalledPreference(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(APP_INSTALLED_HINT_KEY, "1");
    window.localStorage.setItem(BANNER_DISMISSED_KEY, "1");
  } catch {
    // Ignore storage errors
  }
}

/**
 * Reliably checks standard browser signals to detect if GECK College Helpdesk
 * is already installed or currently launching the session.
 */
export async function detectAppAlreadyInstalled(packageId = "in.ac.geckishanganj.helpdesk"): Promise<boolean> {
  if (typeof window === "undefined") return false;

  try {
    if (window.localStorage.getItem(APP_INSTALLED_HINT_KEY) === "1") {
      return true;
    }
  } catch {
    // Continue checking standard runtime signals
  }

  // Launched directly from the Android app (Custom Tab / WebView / TWA referrer)
  if (
    typeof document !== "undefined" &&
    document.referrer?.startsWith(`android-app://${packageId}`)
  ) {
    return true;
  }

  // Standalone display mode
  if (typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone)").matches) {
    return true;
  }

  const nav = navigator as NavigatorWithRelatedApps;
  if (nav.standalone === true) {
    return true;
  }

  // Standard Web App API (Android Chrome 80+)
  if (typeof nav.getInstalledRelatedApps === "function") {
    try {
      const related = await nav.getInstalledRelatedApps();
      if (
        Array.isArray(related) &&
        related.some(
          (app) =>
            app.id === packageId ||
            (typeof app.url === "string" && app.url.includes("geckcollegehelpdesk"))
        )
      ) {
        return true;
      }
    } catch {
      // Unsupported context / permission restriction
    }
  }

  return false;
}

export function trackAndroidDownloadClick(): void {
  if (typeof window === "undefined") return;
  const endpoint = "/api/app/download-track";
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([JSON.stringify({ ts: Date.now() })], {
        type: "application/json",
      });
      if (navigator.sendBeacon(endpoint, blob)) {
        return;
      }
    }
    fetch(endpoint, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: "{}",
    }).catch(() => {});
  } catch {
    // Non-blocking telemetry failure must never hinder download
  }
}
