"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download, Smartphone, X } from "lucide-react";
import {
  detectAppAlreadyInstalled,
  dismissBannerPreference,
  isAndroidUserAgent,
  isBannerDismissed,
  markAppInstalledPreference,
} from "@/lib/androidInstallDetection";

export default function AndroidInstallBanner() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let active = true;

    async function evaluateEligibility() {
      if (pathname === "/download") {
        setVisible(false);
        return;
      }
      if (!isAndroidUserAgent()) return;
      if (isBannerDismissed()) return;

      const installed = await detectAppAlreadyInstalled();
      if (!installed && active) {
        setVisible(true);
      }
    }

    evaluateEligibility();
    return () => {
      active = false;
    };
  }, [pathname]);

  if (!visible || pathname === "/download") {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Android App Install Promotion"
      className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:max-w-md animate-in fade-in slide-in-from-bottom-3 duration-300"
    >
      <div className="rounded-2xl border border-primary/30 bg-card/95 backdrop-blur-md p-3.5 shadow-2xl flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary border border-primary/25">
          <Smartphone className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold text-foreground truncate">
            GECK College Helpdesk App
          </p>
          <p className="text-[11px] text-muted-foreground leading-snug">
            Faster notices, results &amp; grievance tracking on Android.
          </p>
          <button
            type="button"
            onClick={() => {
              markAppInstalledPreference();
              setVisible(false);
            }}
            className="mt-0.5 text-[10px] font-semibold text-primary hover:underline cursor-pointer"
          >
            Already installed
          </button>
        </div>

        <Link
          href="/download"
          onClick={() => setVisible(false)}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:opacity-90 transition shadow-xs"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Get App</span>
        </Link>

        <button
          type="button"
          onClick={() => {
            dismissBannerPreference();
            setVisible(false);
          }}
          aria-label="Dismiss Android app promotion banner"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
