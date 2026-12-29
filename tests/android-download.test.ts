import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_BLOB_APK_URL,
  getAndroidAppConfig,
  isValidApkUrl,
} from "../src/lib/androidAppConfig";
import { isAndroidUserAgent } from "../src/lib/androidInstallDetection";
import { generateDownloadQrSvg } from "../src/lib/qrGenerator";
import { selectLatestApkBlob } from "../src/lib/vercelBlobRelease";

test("getAndroidAppConfig uses exclusive Vercel Blob storage URL and supports env overrides", () => {
  const defaultCfg = getAndroidAppConfig({});
  assert.equal(defaultCfg.apkUrl, DEFAULT_BLOB_APK_URL);
  assert.ok(defaultCfg.apkUrl.startsWith("https://"));
  assert.equal(defaultCfg.blobPrefix, "geck-app/");
  assert.equal(defaultCfg.version, "1.11.2");
  assert.equal(defaultCfg.versionCode, "203");
  assert.equal(defaultCfg.packageName, "in.ac.geckishanganj.helpdesk");

  const updatedCfg = getAndroidAppConfig({
    ANDROID_APK_URL: "https://example.public.blob.vercel-storage.com/geck-app/app-v2.0.0.apk",
    ANDROID_APP_VERSION: "2.0.0",
    ANDROID_APP_VERSION_CODE: "12",
    ANDROID_APP_RELEASE_DATE: "2027-01-15",
    ANDROID_APP_FILE_SIZE: "48.20 MB",
  });
  assert.equal(
    updatedCfg.apkUrl,
    "https://example.public.blob.vercel-storage.com/geck-app/app-v2.0.0.apk"
  );
  assert.equal(updatedCfg.version, "2.0.0");
  assert.equal(updatedCfg.downloadFileName, "GECK-College-Helpdesk-v2.0.0.apk");
  assert.equal(updatedCfg.fileSizeDisplay, "48.20 MB");
});

test("isValidApkUrl enforces HTTPS and rejects repo-relative or unsafe URIs", () => {
  assert.equal(isValidApkUrl(DEFAULT_BLOB_APK_URL), true);
  assert.equal(isValidApkUrl("/downloads/GECK-College-Helpdesk.apk"), false);
  assert.equal(isValidApkUrl("http://insecure.example.com/app.apk"), false);
  assert.equal(isValidApkUrl("javascript:alert(1)"), false);
  assert.equal(isValidApkUrl("//evil.example.com/app.apk"), false);
});

test("selectLatestApkBlob picks newest signed APK under geck-app/ automatically", () => {
  const base = getAndroidAppConfig({});
  const selected = selectLatestApkBlob(
    [
      {
        pathname: "other-folder/ignored.apk",
        url: "https://pzkl0el2nwtlrzyu.public.blob.vercel-storage.com/other-folder/ignored.apk",
        size: 1000,
        uploadedAt: "2027-05-01T00:00:00Z",
      },
      {
        pathname: "geck-app/GECK-College-Helpdesk-v1.0.0.apk",
        url: DEFAULT_BLOB_APK_URL,
        size: 57013534,
        uploadedAt: "2026-12-13T04:00:00Z",
      },
      {
        pathname: "geck-app/GECK-College-Helpdesk-v1.1.0.apk",
        url: "https://pzkl0el2nwtlrzyu.public.blob.vercel-storage.com/geck-app/GECK-College-Helpdesk-v1.1.0.apk",
        size: 52428800,
        uploadedAt: "2026-12-20T10:00:00Z",
      },
    ],
    base,
    {}
  );

  assert.equal(
    selected.apkUrl,
    "https://pzkl0el2nwtlrzyu.public.blob.vercel-storage.com/geck-app/GECK-College-Helpdesk-v1.1.0.apk"
  );
  assert.equal(selected.version, "1.1.0");
  assert.equal(selected.versionCode, "110");
  assert.equal(selected.fileSizeDisplay, "50.00 MB");
  assert.equal(selected.releaseDate, "2026-12-20");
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
});
