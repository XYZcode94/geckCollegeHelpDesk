"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { RefreshCw, ShieldAlert } from "lucide-react";
import type { TurnstileAction } from "@/lib/turnstile";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement | string,
        options: {
          sitekey: string;
          action?: string;
          theme?: "auto" | "light" | "dark";
          size?: "normal" | "compact" | "flexible";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: (errorCode?: string) => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const DEFAULT_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";

let scriptLoadPromise: Promise<void> | null = null;

function formatTurnstileError(errorCode?: string): string {
  const code = String(errorCode || "").trim();
  if (code === "110100" || code === "110110") {
    return `Security check misconfigured (invalid site key, code ${code}).`;
  }
  if (code === "110200") {
    return `Security check not authorized for this domain (code ${code}).`;
  }
  if (code === "200100") {
    return `Device clock appears out of sync (code ${code}).`;
  }
  if (code) {
    return `Security check failed (code ${code}). Please retry.`;
  }
  return "Security check failed to load. Please retry.";
}

function loadTurnstileScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.turnstile) return Promise.resolve();
  if (scriptLoadPromise) return scriptLoadPromise;

  scriptLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    if (existing) {
      if (window.turnstile || existing.dataset.loaded === "true") {
        resolve();
        return;
      }
      const onLoad = () => {
        existing.dataset.loaded = "true";
        resolve();
      };
      const onError = () => {
        scriptLoadPromise = null;
        reject(new Error("Turnstile script failed"));
      };
      existing.addEventListener("load", onLoad, { once: true });
      existing.addEventListener("error", onError, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => {
      scriptLoadPromise = null;
      reject(new Error("Failed to load security verification script."));
    };
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

export interface TurnstileWidgetProps {
  action: TurnstileAction;
  onTokenChange: (token: string | null) => void;
  resetSignal?: number;
  theme?: "auto" | "light" | "dark";
  size?: "normal" | "compact" | "flexible";
  siteKey?: string;
  className?: string;
}

export function TurnstileWidget({
  action,
  onTokenChange,
  resetSignal = 0,
  theme = "auto",
  size = "flexible",
  siteKey = DEFAULT_SITE_KEY,
  className = "",
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const uniqueId = useId();
  const [status, setStatus] = useState<"loading" | "ready" | "error" | "expired">("loading");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    if (!siteKey) {
      return;
    }

    let cancelled = false;
    setStatus("loading");
    setErrorMsg(null);
    onTokenChangeRef.current(null);

    loadTurnstileScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile) return;
        if (widgetIdRef.current) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {
            // Ignore cleanup errors
          }
          widgetIdRef.current = null;
        }
        containerRef.current.innerHTML = "";
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action,
          theme,
          size,
          callback: (token: string) => {
            if (cancelled) return;
            setStatus("ready");
            setErrorMsg(null);
            onTokenChangeRef.current(token);
          },
          "expired-callback": () => {
            if (cancelled) return;
            setStatus("expired");
            onTokenChangeRef.current(null);
          },
          "error-callback": (errorCode?: string) => {
            if (cancelled) return;
            setStatus("error");
            setErrorMsg(formatTurnstileError(errorCode));
            onTokenChangeRef.current(null);
          },
        });
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
        setErrorMsg("Unable to reach security verification service.");
        onTokenChangeRef.current(null);
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore unmount cleanup errors
        }
        widgetIdRef.current = null;
      }
    };
  }, [action, siteKey, theme, size]);

  useEffect(() => {
    if (resetSignal === 0) return;
    onTokenChangeRef.current(null);
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
        setStatus("ready");
        setErrorMsg(null);
      } catch {
        setStatus("error");
      }
    }
  }, [resetSignal]);

  if (!siteKey) {
    // Do not block local builds when NEXT_PUBLIC_TURNSTILE_SITE_KEY is intentionally unset
    return null;
  }

  const handleRetry = () => {
    onTokenChangeRef.current(null);
    setErrorMsg(null);
    setStatus("loading");
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
        setStatus("ready");
      } catch {
        setStatus("error");
        setErrorMsg("Please refresh the page and try again.");
      }
    }
  };

  return (
    <div className={`space-y-1.5 ${className}`} data-turnstile-id={uniqueId}>
      <div
        ref={containerRef}
        className="min-h-[65px] w-full overflow-hidden rounded-xl"
        aria-label="Security verification"
      />
      {status === "expired" && (
        <div className="flex items-center justify-between gap-2 text-xs text-amber-600 dark:text-amber-400">
          <span>Verification expired. Please verify again.</span>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80 cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" /> Retry
          </button>
        </div>
      )}
      {status === "error" && errorMsg && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          <span className="inline-flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            {errorMsg}
          </span>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80 cursor-pointer shrink-0"
          >
            <RefreshCw className="h-3 w-3" /> Retry
          </button>
        </div>
      )}
    </div>
  );
}
