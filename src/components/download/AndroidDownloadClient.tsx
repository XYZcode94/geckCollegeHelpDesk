"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import type { AndroidAppConfig } from "@/lib/androidAppConfig";
import {
  detectAppAlreadyInstalled,
  markAppInstalledPreference,
  trackAndroidDownloadClick,
} from "@/lib/androidInstallDetection";

interface Props {
  config: AndroidAppConfig;
  qrSvg: string;
  initialDownloadCount: number;
  downloadPageUrl: string;
}

const INSTALL_STEPS = [
  {
    step: "01",
    title: "Tap Download Signed APK",
    desc: "Download the verified release package directly in Android Chrome or your mobile browser.",
  },
  {
    step: "02",
    title: "Open from Chrome Downloads",
    desc: "When finished, tap Open on the notification bar (or Chrome menu → Downloads → tap the .apk file).",
  },
  {
    step: "03",
    title: "Allow Browser Install Permission",
    desc: 'If Android asks about installing unknown apps, tap Settings → enable "Allow from this source" once.',
  },
  {
    step: "04",
    title: "Tap Install & Sign In",
    desc: "Press Install, launch GECK College Helpdesk, and sign in with your Student, Staff, or Admin credentials.",
  },
];

export default function AndroidDownloadClient({
  config,
  qrSvg,
  initialDownloadCount,
  downloadPageUrl,
}: Props) {
  const [downloadCount, setDownloadCount] = useState(initialDownloadCount);
  const [alreadyInstalled, setAlreadyInstalled] = useState(false);
  const [copiedKey, setCopiedKey] = useState<"sha" | "url" | null>(null);

  useEffect(() => {
    let active = true;
    detectAppAlreadyInstalled(config.packageName).then((found) => {
      if (active && found) {
        setAlreadyInstalled(true);
      }
    });
    return () => {
      active = false;
    };
  }, [config.packageName]);

  const handleDownloadClick = () => {
    trackAndroidDownloadClick();
    setDownloadCount((c) => c + 1);
  };

  const copyText = async (value: string, key: "sha" | "url") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleDownloadQrSvg = () => {
    try {
      const blob = new Blob([qrSvg], { type: "image/svg+xml;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = "geck-android-download-qr.svg";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      // Fallback ignored cleanly
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14 lg:px-12 space-y-10">
      {/* Header Banner */}
      <section className="rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-xs">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_.75fr] lg:items-center">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-bold text-primary">
                <Smartphone className="h-3.5 w-3.5" />
                <span>OFFICIAL ANDROID COMPANION</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Signed Release Build</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                v{config.version} · {config.fileSizeDisplay}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-foreground leading-[1.08]">
              {config.appName}
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl">
              Native Android portal for Government Engineering College Kishanganj. Access official notices, BEU results, timetables, syllabus &amp; PYQs, admission downloads, faculty directory, and live grievance tracking directly on your phone.
            </p>

            {alreadyInstalled ? (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      Detected on this Android device
                    </p>
                    <p className="text-xs text-muted-foreground">
                      You can open the installed app directly or download the latest APK below.
                    </p>
                  </div>
                </div>
                <a
                  href="geckhelpdesk://"
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:opacity-90 transition shrink-0"
                >
                  <span>Open App</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ) : null}

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <a
                href={config.apkUrl}
                download={config.downloadFileName}
                onClick={handleDownloadClick}
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-sm hover:opacity-95 active:scale-[0.99] transition"
              >
                <Download className="h-4 w-4" />
                <span>Download Signed APK (v{config.version})</span>
              </a>

              <button
                type="button"
                onClick={() => copyText(downloadPageUrl, "url")}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-border bg-background px-5 py-3 text-xs font-bold text-foreground hover:bg-muted/60 transition cursor-pointer"
              >
                {copiedKey === "url" ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-muted-foreground" />
                    <span>Copy Download Page Link</span>
                  </>
                )}
              </button>

              {!alreadyInstalled ? (
                <button
                  type="button"
                  onClick={() => {
                    markAppInstalledPreference();
                    setAlreadyInstalled(true);
                  }}
                  className="inline-flex min-h-10 items-center justify-center text-xs font-semibold text-muted-foreground hover:text-foreground underline underline-offset-4 px-2 cursor-pointer"
                >
                  I already installed it
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-muted-foreground border-t border-border">
              <span>
                Package: <strong className="font-mono text-foreground">{config.packageName}</strong>
              </span>
              <span>
                Released: <strong className="text-foreground">{config.releaseDate}</strong>
              </span>
              <span>
                Downloads: <strong className="text-foreground">{downloadCount.toLocaleString("en-IN")}</strong>
              </span>
            </div>
          </div>

          {/* QR Code Card */}
          <div className="rounded-2xl border border-border bg-background p-6 flex flex-col items-center text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <QrCode className="h-4 w-4" />
              <span>Scan to Download on Phone</span>
            </div>
            <div
              className="rounded-2xl border border-border bg-white p-3 shadow-xs w-[210px] h-[210px] flex items-center justify-center [&_svg]:w-full [&_svg]:h-full"
              aria-label="QR Code for GECK College Helpdesk Android download page"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            <p className="text-xs text-muted-foreground max-w-[240px] leading-relaxed">
              Point your Android camera or QR scanner to open{" "}
              <span className="font-mono text-foreground">/download</span> directly in mobile Chrome.
            </p>
            <button
              type="button"
              onClick={handleDownloadQrSvg}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground hover:bg-muted/60 transition cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-primary" />
              <span>Save QR (SVG)</span>
            </button>
          </div>
        </div>
      </section>

      {/* Metadata & Verification Grid */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-4">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-foreground">
            Release Details &amp; Integrity
          </h2>
          <dl className="divide-y divide-border text-sm">
            {[
              ["Application Name", config.appName],
              ["Version", `v${config.version} (Build ${config.versionCode})`],
              ["Release Date", config.releaseDate],
              ["APK File Size", config.fileSizeDisplay],
              ["Compatibility", config.minAndroid],
              ["Android Package", config.packageName],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-4 py-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-semibold text-foreground text-right font-mono text-xs sm:text-sm">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          {config.sha256 ? (
            <div className="rounded-2xl border border-border bg-muted/40 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Release APK SHA-256 Checksum
                </span>
                <button
                  type="button"
                  onClick={() => copyText(config.sha256, "sha")}
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  {copiedKey === "sha" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedKey === "sha" ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <p className="font-mono text-[11px] text-foreground break-all select-all">
                {config.sha256}
              </p>
            </div>
          ) : null}
        </div>

        {/* What's Included */}
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-foreground">
              Release Highlights
            </h2>
          </div>
          <ul className="space-y-3">
            {config.releaseNotes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground leading-relaxed">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2 border-t border-border flex flex-wrap gap-3 text-xs">
            <Link href="/notices" className="font-bold text-primary hover:underline">
              Browse Notices →
            </Link>
            <Link href="/admission-help" className="font-bold text-primary hover:underline">
              Admission Desk →
            </Link>
            <Link href="/student-helpdesk" className="font-bold text-primary hover:underline">
              Student Help Desk →
            </Link>
          </div>
        </div>
      </section>

      {/* Step-by-Step Android Chrome Installation Guide */}
      <section className="rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            STEP-BY-STEP GUIDE
          </p>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-foreground">
            How to Install on Android Chrome &amp; Mobile Browsers
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INSTALL_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-border bg-background p-5 space-y-2"
            >
              <span className="font-serif text-2xl font-bold text-primary">{item.step}</span>
              <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
