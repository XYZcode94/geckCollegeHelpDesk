import assert from "node:assert/strict";
import test from "node:test";
import { getAndroidAppConfig, isValidApkUrl } from "../src/lib/androidAppConfig";
import { isAndroidUserAgent } from "../src/lib/androidInstallDetection";
import { generateDownloadQrSvg } from "../src/lib/qrGenerator";

test("getAndroidAppConfig supports zero-code env overrides for APK URL and version", () => {
  const defaultCfg = getAndroidAppConfig({});
  assert.equal(defaultCfg.apkUrl, "/downloads/GECK-College-Helpdesk.apk");
  assert.equal(defaultCfg.version, "1.0.0");
  assert.equal(defaultCfg.packageName, "in.ac.geckishanganj.helpdesk");

  const updatedCfg = getAndroidAppConfig({
    ANDROID_APK_URL: "https://cdn.example.edu/geck/geck-v2.0.0.apk",
    ANDROID_APP_VERSION: "2.0.0",
    ANDROID_APP_VERSION_CODE: "12",
    ANDROID_APP_RELEASE_DATE: "2027-01-15",
    ANDROID_APP_FILE_SIZE: "48.20 MB",
  });
  assert.equal(updatedCfg.apkUrl, "https://cdn.example.edu/geck/geck-v2.0.0.apk");
  assert.equal(updatedCfg.version, "2.0.0");
  assert.equal(updatedCfg.downloadFileName, "GECK-College-Helpdesk-v2.0.0.apk");
  assert.equal(updatedCfg.fileSizeDisplay, "48.20 MB");
});

test("isValidApkUrl enforces safe relative paths or HTTPS origins", () => {
  assert.equal(isValidApkUrl("/downloads/GECK-College-Helpdesk.apk"), true);
  assert.equal(isValidApkUrl("https://cdn.example.edu/app.apk"), true);
  assert.equal(isValidApkUrl("http://insecure.example.com/app.apk"), false);
  assert.equal(isValidApkUrl("javascript:alert(1)"), false);
  assert.equal(isValidApkUrl("//evil.example.com/app.apk"), false);
});

test("generateDownloadQrSvg emits crisp SVG QR matrix for /download", async () => {
  const svg = await generateDownloadQrSvg("https://geckcollegehelpdesk.vercel.app/download");
  assert.ok(svg.includes("<svg"));
  assert.ok(svg.includes("</svg>"));
  assert.ok(svg.length > 500);
});

test("isAndroidUserAgent accurately isolates Android browsers from desktop/iOS", () => {
  assert.equal(
    isAndroidUserAgent(
      "Mozilla/5.0 (Linux; Android 15; 2312FRAFDI) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36"
    ),
    true
  );
  assert.equal(
    isAndroidUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"
    ),
    false
  );
  assert.equal(
    isAndroidUserAgent(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15"
    ),
    false
  );
});
