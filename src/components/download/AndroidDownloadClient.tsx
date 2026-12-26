"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FolderDown,
  HardDrive,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import type { AndroidAppConfig } from "@/lib/androidAppConfig";
import {
  detectAppAlreadyInstalled,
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
    icon: Download,
    title: "Download",
    desc: "Tap the button to save the APK.",
  },
  {
    icon: FolderDown,
    title: "Open",
    desc: "Tap the file from Downloads.",
  },
  {
    icon: ShieldCheck,
    title: "Allow",
    desc: "Enable browser install once.",
  },
  {
    icon: Sparkles,
    title: "Launch",
    desc: "Install and sign in with GECK ID.",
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
  const [copied, setCopied] = useState(false);
  const [hashCopied, setHashCopied] = useState(false);

  useEffect(() => {
    let active = true;
    detectAppAlreadyInstalled(config.packageName).then((found) => {
      if (active && found) setAlreadyInstalled(true);
    });
    return () => {
      active = false;
    };
  }, [config.packageName]);

  const handleDownloadClick = () => {
    trackAndroidDownloadClick();
    setDownloadCount((c) => c + 1);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(downloadPageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopyHash = async () => {
    try {
      await navigator.clipboard.writeText(config.sha256);
      setHashCopied(true);
      setTimeout(() => setHashCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16 space-y-8">
      {/* Main Hero Card */}
      <section className="rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-sm">
        <div className="grid gap-8 md:grid-cols-[1.2fr_.8fr] md:items-center">
          <div className="space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-xs">
                <Smartphone className="h-7 w-7" />
              </div>
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-foreground leading-tight">
                  {config.appName}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">
                    v{config.version} (Build {config.versionCode})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <HardDrive className="h-3.5 w-3.5" />
                    {config.fileSizeDisplay}
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Signed APK
                  </span>
                </div>
              </div>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
              Official Android companion for GEC Kishanganj — notices, timetables, results, campus directories, and helpdesk in one fast app.
            </p>

            {alreadyInstalled ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>App detected on this device</span>
                </div>
                <a
                  href="geckhelpdesk://"
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:opacity-90 transition"
                >
                  Open <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={config.apkUrl}
                download={config.downloadFileName}
                onClick={handleDownloadClick}
                className="inline-flex min-h-12 flex-1 sm:flex-initial items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-sm hover:opacity-95 active:scale-[0.98] transition"
              >
                <Download className="h-4 w-4" />
                <span>Download APK</span>
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                title="Copy download page link"
                aria-label="Copy download page link"
                className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-background text-foreground hover:border-primary/40 hover:bg-accent hover:text-primary transition cursor-pointer shrink-0"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1">
              <span>{config.minAndroid}</span>
              <span aria-hidden="true">•</span>
              <span>{downloadCount.toLocaleString("en-IN")} downloads</span>
              <span aria-hidden="true">•</span>
              <span>Updated {config.releaseDate}</span>
            </div>
          </div>

          {/* QR Card */}
          <div className="rounded-2xl border border-border bg-background p-5 flex flex-col items-center text-center gap-3">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary">
              <QrCode className="h-3.5 w-3.5" />
              <span>Scan to Install</span>
            </div>
            <div
              className="rounded-xl border border-border bg-white p-2.5 shadow-xs w-[176px] h-[176px] flex items-center justify-center [&_svg]:w-full [&_svg]:h-full"
              aria-label="QR Code for GECK Android download page"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
          </div>
        </div>
      </section>

      {/* Clean 4-Step Icon Install Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {INSTALL_STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-border bg-card p-4 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-mono font-bold text-muted-foreground">
                  0{idx + 1}
                </span>
              </div>
              <h2 className="text-sm font-bold text-foreground">{item.title}</h2>
              <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Release Notes & Verification */}
      {config.releaseNotes?.length > 0 ? (
        <section className="rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-foreground">
                What&apos;s new in v{config.version}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Build {config.versionCode} · Released {config.releaseDate} · {config.fileSizeDisplay}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Signed Build
            </span>
          </div>

          <ul className="space-y-2.5 text-sm text-muted-foreground">
            {config.releaseNotes.map((note, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                <span className="leading-relaxed">{note}</span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-muted-foreground">
            <div className="min-w-0 space-y-0.5">
              <div className="font-semibold text-foreground">
                Package: <span className="font-mono font-normal text-muted-foreground">{config.packageName}</span>
              </div>
              <div className="truncate font-mono text-[11px]">
                SHA-256: {config.sha256}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyHash}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:border-primary/40 hover:text-primary transition cursor-pointer"
            >
              {hashCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy SHA-256</span>
                </>
              )}
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
