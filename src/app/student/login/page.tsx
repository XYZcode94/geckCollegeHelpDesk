"use client";

import React, { useCallback, useState, Suspense } from "react";
import { useClearSecretOnLeave } from "@/hooks/useClearSecretOnLeave";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  GraduationCap,
  Lock,
  User,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Building2,
} from "lucide-react";

function LoginContent() {
  const searchParams = useSearchParams();

  const rawFrom = searchParams.get("from");

  const safeRedirectUrl =
    rawFrom &&
    rawFrom.startsWith("/") &&
    !rawFrom.startsWith("//")
      ? rawFrom
      : "/dashboard";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);

  const clearPassword = useCallback(() => {
    setPassword("");
    setShowPassword(false);
  }, []);
  useClearSecretOnLeave(clearPassword);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
          turnstileToken,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setTurnstileReset((n) => n + 1);
        throw new Error(
          data.message ||
            "Invalid credentials. Please verify your details."
        );
      }

      /*
       * Student-only session.
       * No staff_session or admin session is created here.
       */
      if (data.student) {
        localStorage.setItem(
          "student_session",
          JSON.stringify(data.student)
        );
      }

      /*
       * Redirect only to a safe internal student route.
       */
      clearPassword();
      window.location.href = safeRedirectUrl;
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Authentication failed."
      );

      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="mx-auto w-full max-w-md">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground min-w-0">
            <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />

            <span className="truncate">Government Engineering College</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-[11px] font-bold tracking-wide uppercase shrink-0">
            <Sparkles className="h-3 w-3" />

            Portal Access
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-xl">
          <div className="flex items-center gap-3.5 border-b border-border pb-6 mb-6">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <GraduationCap className="h-6 w-6" />
            </div>

            <div className="min-w-0">
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                Student Sign In
              </h1>

              <p className="text-xs text-muted-foreground mt-0.5">
                Access your academic records, schedules &amp; services
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive text-xs flex items-center gap-2.5 animate-in fade-in duration-200">
              <AlertCircle className="h-4 w-4 shrink-0" />

              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                Student Identifier *
              </label>

              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                <input
                  type="text"
                  required
                  autoComplete="username"
                  spellCheck={false}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Roll No / Reg No / Email"
                  className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition shadow-xs"
                />
              </div>

              <p className="text-[11px] text-muted-foreground">
                You can use your Roll Number, Registration Number, or
                registered Email.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Password *
                </label>

                <Link
                  href="/student/forgot-password"
                  className="inline-flex min-h-9 items-center px-1 text-[11px] font-bold text-primary hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full min-h-11 pl-10 pr-12 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition shadow-xs"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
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
              action="student_login"
              onTokenChange={setTurnstileToken}
              resetSignal={turnstileReset}
            />

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-bold text-xs uppercase tracking-wider transition shadow-xs cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />

                    <span>Sign In to Portal</span>

                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-border text-center text-xs text-muted-foreground">
            Don&apos;t have an account yet?{" "}

            <Link
              href={`/student/signup?from=${encodeURIComponent(
                safeRedirectUrl
              )}`}
              className="font-bold text-primary hover:underline inline-flex min-h-10 items-center gap-1 px-1"
            >
              Enroll here
            </Link>
          </div>
        </div>

        <p className="text-center text-[11px] font-mono text-muted-foreground mt-6">
          Protected by role-based session tokens & encrypted database
          credentials.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="animate-spin h-7 w-7 text-primary" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}