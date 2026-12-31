"use client";

import React, { useEffect, useMemo, useRef, useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

const PASSWORD_RULES = [
  { id: "len", label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { id: "upper", label: "One uppercase letter (A-Z)", test: (v: string) => /[A-Z]/.test(v) },
  { id: "lower", label: "One lowercase letter (a-z)", test: (v: string) => /[a-z]/.test(v) },
  { id: "digit", label: "One number (0-9)", test: (v: string) => /[0-9]/.test(v) },
  { id: "symbol", label: "One special character (!@#$...)", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
] as const;

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);

  const ruleStates = useMemo(
    () => PASSWORD_RULES.map((r) => ({ ...r, passed: r.test(newPassword) })),
    [newPassword]
  );
  const passedCount = ruleStates.filter((r) => r.passed).length;
  const allRulesPassed = passedCount === PASSWORD_RULES.length;
  const passwordsMatch = confirmPassword.length > 0 && newPassword === confirmPassword;

  const appDeepLink = token
    ? `geckhelpdesk://reset-password?token=${encodeURIComponent(token)}`
    : "geckhelpdesk://reset-password";

  const autoLaunchAttemptedRef = useRef(false);

  // Auto-detect Android and attempt to open directly in the installed GECK app once
  useEffect(() => {
    if (!token || autoLaunchAttemptedRef.current) return;
    if (typeof navigator === "undefined") return;
    const isAndroid = /android/i.test(navigator.userAgent || "");
    if (!isAndroid) return;
    autoLaunchAttemptedRef.current = true;
    const timer = window.setTimeout(() => {
      window.location.href = appDeepLink;
    }, 150);
    return () => window.clearTimeout(timer);
  }, [token, appDeepLink]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (!token) {
      setMessage({ type: "error", text: "Invalid link. Missing security token." });
      setLoading(false);
      return;
    }

    if (!allRulesPassed) {
      setMessage({
        type: "error",
        text: "Please meet all password strength requirements listed below.",
      });
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/student/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword, turnstileToken }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setTurnstileReset((n) => n + 1);
        throw new Error(data.message || "Failed to reset password.");
      }

      setMessage({
        type: "success",
        text: "Password updated successfully! Redirecting you to Sign In...",
      });

      setTimeout(() => {
        router.push("/student/login");
      }, 2000);
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to reset password.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12 text-foreground">
        <div className="bg-card py-8 px-6 shadow-xl border border-border rounded-3xl text-center max-w-sm w-full space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
              GEC Kishanganj
            </p>
            <h1 className="font-serif text-xl font-bold text-foreground">
              Invalid or Expired Link
            </h1>
            <p className="text-xs text-muted-foreground leading-relaxed">
              This password reset token is missing, expired, or has already been used. Request a fresh link to continue.
            </p>
          </div>
          <div className="space-y-2.5">
            <Link
              href="/student/forgot-password"
              className="inline-flex min-h-11 items-center justify-center w-full bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider rounded-xl hover:opacity-90 transition shadow-xs"
            >
              Request New Reset Link
            </Link>
            <Link
              href="/student/login"
              className="inline-flex min-h-11 items-center justify-center w-full border border-border bg-background text-foreground text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-muted transition"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-5">
        {/* Institutional Header */}
        <div className="flex flex-col items-center text-center gap-2.5">
          <div className="h-14 w-14 rounded-2xl border border-border bg-card shadow-sm flex items-center justify-center p-2">
            <Image
              src="/logo.png"
              alt="GEC Kishanganj"
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
              priority
            />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              Government Engineering College, Kishanganj
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Student Portal · Account Recovery
            </p>
          </div>
        </div>

        {/* Open in Android App Banner */}
        <a
          href={appDeepLink}
          className="flex items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-primary/8 hover:bg-primary/12 px-4 py-3 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0">
              <Smartphone className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-foreground truncate">
                Have the GECK Android App?
              </p>
              <p className="text-[11px] text-muted-foreground truncate">
                Tap to open this reset link in the app
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-primary shrink-0" />
        </a>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 px-2">
          <div className="flex items-center gap-1.5">
            <span className="h-6 w-6 rounded-full bg-emerald-600 text-white flex items-center justify-center">
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-xs font-semibold text-muted-foreground">Email Link</span>
          </div>
          <div className="h-0.5 flex-1 bg-emerald-600 rounded-full" />
          <div className="flex items-center gap-1.5">
            <span
              className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                message?.type === "success"
                  ? "bg-emerald-600 text-white"
                  : "bg-primary text-primary-foreground"
              }`}
            >
              {message?.type === "success" ? <Check className="h-3.5 w-3.5" /> : "2"}
            </span>
            <span className="text-xs font-bold text-foreground">New Password</span>
          </div>
        </div>

        {/* Main Card */}
        <div className="rounded-3xl border border-border bg-card p-5 sm:p-7 shadow-xl space-y-5">
          <div className="flex items-center gap-3.5 border-b border-border pb-4">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <ShieldCheck className="h-5.5 w-5.5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-serif text-xl font-bold tracking-tight text-foreground">
                Set New Password
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Security token verified from your email link
              </p>
            </div>
          </div>

          {message && (
            <div
              className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
                message.type === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-destructive/30 bg-destructive/10 text-destructive"
              }`}
            >
              {message.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed font-medium">{message.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                New Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  className="w-full min-h-11 pl-10 pr-12 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {/* Strength Bar + Checklist */}
              {newPassword.length > 0 && (
                <div className="pt-2 space-y-2">
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          i <= passedCount
                            ? passedCount === 5
                              ? "bg-emerald-500"
                              : passedCount >= 3
                                ? "bg-amber-500"
                                : "bg-destructive"
                            : "bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-1 gap-1">
                    {ruleStates.map((rule) => (
                      <div
                        key={rule.id}
                        className={`flex items-center gap-1.5 text-[11px] ${
                          rule.passed
                            ? "text-emerald-600 dark:text-emerald-400 font-medium"
                            : "text-muted-foreground"
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3 shrink-0" />
                        <span>{rule.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                Confirm New Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                  className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition"
                />
              </div>
              {confirmPassword.length > 0 && (
                <p
                  className={`text-[11px] font-semibold flex items-center gap-1 ${
                    passwordsMatch
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-destructive"
                  }`}
                >
                  {passwordsMatch ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Passwords match</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-3 w-3" />
                      <span>Passwords do not match</span>
                    </>
                  )}
                </p>
              )}
            </div>

            <TurnstileWidget
              action="reset_password"
              onTokenChange={setTurnstileToken}
              resetSignal={turnstileReset}
            />

            <button
              type="submit"
              disabled={loading || message?.type === "success"}
              className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-bold text-xs uppercase tracking-wider transition shadow-xs cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>Update Password</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>

          <div className="border-t border-border pt-4 flex items-center justify-between gap-2 text-xs">
            <Link
              href="/student/login"
              className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign In</span>
            </Link>
            <Link
              href="/student/forgot-password"
              className="font-semibold text-primary hover:underline"
            >
              Request new link
            </Link>
          </div>
        </div>

        <p className="text-center text-[11px] text-muted-foreground leading-relaxed">
          Updating your password automatically signs out all other active sessions for your security.
        </p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="animate-spin h-7 w-7 text-primary" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
