"use client";

import React, { useCallback, useState, useEffect, Suspense } from "react";
import { useClearSecretOnLeave } from "@/hooks/useClearSecretOnLeave";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Briefcase,
  Lock,
  Mail,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

function StaffLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("from");

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const clearPassword = useCallback(() => {
    setPassword("");
    setShowPassword(false);
  }, []);
  useClearSecretOnLeave(clearPassword);
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);

  // Inside src/app/staff/login/page.tsx inside StaffLoginForm:
  // Inside StaffLoginForm in src/app/staff/login/page.tsx:

  useEffect(() => {
    // Wipe client storage
    localStorage.removeItem("staff_session");
    sessionStorage.clear();

    // Forcibly clear any lingering provisional token on the server
    fetch("/api/staff/clear-temp", { method: "POST" }).catch(() => null);

    // If page was loaded from back-forward cache (bfcache), hard reload so middleware runs fresh
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        window.location.reload();
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);



  useEffect(() => {
    // 1. Wipe client storage
    localStorage.removeItem("staff_session");
    sessionStorage.clear();

    // 2. Instruct the server to delete lingering provisional cookies
    fetch("/api/staff/clear-temp", { method: "POST" }).catch(() => null);
  }, []);


  // 1. Force reload if page is restored from browser Back-Forward Cache (bfcache)
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        window.location.reload();
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  // 2. Wipe stale client storage when landing on login page
  useEffect(() => {
    localStorage.removeItem("staff_session");
    sessionStorage.clear();
  }, []);

const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // Ensures cookies are transmitted and set reliably
        body: JSON.stringify({ identifier: identifier.trim(), password, turnstileToken }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setTurnstileReset((n) => n + 1);
        throw new Error(data.message || "Invalid credentials.");
      }

      // 1. Dual-channel setup: store temporary token in tab sessionStorage
      if (data.tempToken) {
        sessionStorage.setItem("staff_temp_token", data.tempToken);
      }

      // 2. Only persist regular session data if NOT in provisional setup mode
      if (data.user && !data.mustChangePassword) {
        localStorage.setItem("staff_session", JSON.stringify(data.user));
      } else {
        localStorage.removeItem("staff_session");
      }

      const isSafeRedirect =
        redirectTarget &&
        (redirectTarget === "/staff" || redirectTarget.startsWith("/staff/")) &&
        !redirectTarget.includes("\\");

      // 3. Resolve destination
      let destination = data.redirectUrl || "/staff/dashboard";
      if (data.mustChangePassword) {
        destination = "/staff/set-password";
      } else if (isSafeRedirect) {
        destination = redirectTarget;
      }

      router.refresh();
      // Replace history entry to prevent the Back button from restoring the form
      router.replace(destination);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-xl">
      <div className="flex items-center gap-3.5 border-b border-border pb-6 mb-6">
        <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-accent border border-primary/20 flex items-center justify-center text-primary shadow-xs shrink-0">
          <Briefcase className="h-5 w-5 sm:h-6 sm:w-6" />
        </div>
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-foreground">
            Staff Operations Console
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5 font-medium">
            Authorized Faculty &amp; Administrative Personnel
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive text-xs flex items-center gap-2.5 animate-in fade-in">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Official Email or Employee ID *
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              required
              disabled={loading}
              autoComplete="username"
              spellCheck={false}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. hod.cse@geckishanganj.ac.in or EMP-1001"
              className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition font-medium disabled:opacity-60"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Password *
            </label>
            <Link
              href="/staff/forgot-password"
              className="text-xs font-semibold text-primary hover:underline transition py-1"
            >
              Trouble logging in?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type={showPassword ? "text" : "password"}
              required
              disabled={loading}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full min-h-11 pl-10 pr-12 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition disabled:opacity-60"
            />
            <button
              type="button"
              tabIndex={-1}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <TurnstileWidget
          action="staff_login"
          onTokenChange={setTurnstileToken}
          resetSignal={turnstileReset}
        />

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-11 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.99] disabled:opacity-50 font-bold text-xs uppercase tracking-wider transition shadow-sm cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                <span>Log In to Staff Console</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function StaffLoginPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 min-h-10 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to College Main Portal</span>
        </Link>

        <Suspense
          fallback={
            <div className="rounded-3xl border border-border bg-card p-12 text-center text-xs text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
              Initializing secure console...
            </div>
          }
        >
          <StaffLoginForm />
        </Suspense>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-muted-foreground px-2 pt-2">
          <Link
            href="/student/login"
            className="hover:text-primary underline transition py-1"
          >
            Student Portal
          </Link>
          <Link
            href="/admin/login"
            className="hover:text-primary underline transition py-1"
          >
            Super Admin Console
          </Link>
        </div>
      </div>
    </div>
  );
}