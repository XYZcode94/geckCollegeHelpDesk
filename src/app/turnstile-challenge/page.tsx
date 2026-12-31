"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import type { TurnstileAction } from "@/lib/turnstile";

declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
  }
}

const VALID_ACTIONS = new Set<TurnstileAction>([
  "student_login",
  "staff_login",
  "admin_login",
  "student_signup",
  "email_otp_send",
  "phone_otp_send",
  "phone_otp_verify",
  "forgot_password",
  "reset_password",
  "contact_submit",
  "grievance_submit",
]);

function postToApp(payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const message = JSON.stringify({
    ...payload,
    origin: window.location.origin,
    source: "geck-turnstile",
  });
  window.ReactNativeWebView?.postMessage(message);
}

function TurnstileChallengeContent() {
  const searchParams = useSearchParams();
  const rawAction = (searchParams.get("action") || "student_login") as TurnstileAction;
  const action: TurnstileAction = VALID_ACTIONS.has(rawAction) ? rawAction : "student_login";
  const rawTheme = searchParams.get("theme");
  const theme = rawTheme === "dark" || rawTheme === "light" ? rawTheme : "auto";
  const [resetSignal, setResetSignal] = useState(0);
  const [verified, setVerified] = useState(false);

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";

  useEffect(() => {
    postToApp({ type: "ready", action });
  }, [action]);

  const handleToken = useCallback(
    (token: string | null) => {
      if (token) {
        setVerified(true);
        postToApp({ type: "token", token, action });
      } else {
        setVerified(false);
      }
    },
    [action]
  );

  return (
    <main className="min-h-dvh flex items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-lg text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h1 className="font-serif text-lg font-bold text-foreground">
            Security Verification
          </h1>
          <p className="text-xs text-muted-foreground">
            Quick check to protect GEC Kishanganj services from automated abuse.
          </p>
        </div>

        {!siteKey ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400">
            Turnstile site key is not configured for this environment.
          </div>
        ) : (
          <TurnstileWidget
            action={action}
            theme={theme}
            siteKey={siteKey}
            resetSignal={resetSignal}
            onTokenChange={handleToken}
          />
        )}

        {verified && (
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Verified! Returning to app…
          </p>
        )}

        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              setVerified(false);
              setResetSignal((s) => s + 1);
            }}
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
          >
            Reload Check
          </button>
          <button
            type="button"
            onClick={() => postToApp({ type: "cancel", action })}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </main>
  );
}

export default function TurnstileChallengePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-dvh flex items-center justify-center bg-background p-6 text-xs text-muted-foreground">
          Loading security check…
        </main>
      }
    >
      <TurnstileChallengeContent />
    </Suspense>
  );
}
