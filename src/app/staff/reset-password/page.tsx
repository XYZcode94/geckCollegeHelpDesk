"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import {
  Lock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowLeft,
  KeyRound,
  ShieldCheck,
} from "lucide-react";

function StaffResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [success, setSuccess] = useState(false);

  if (!token) {
    return (
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl text-center space-y-4">
        <div className="h-12 w-12 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center text-destructive mx-auto">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-foreground">Invalid Request</h2>
        <p className="text-xs text-muted-foreground">
          Missing or invalid password reset token. Please request a new recovery link.
        </p>
        <div className="pt-2">
          <Link
            href="/staff/forgot-password"
            className="inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider hover:opacity-90 transition"
          >
            Request Reset Link
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/staff/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: token.trim(),
          password,
          turnstileToken,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setTurnstileReset((n) => n + 1);
        throw new Error(data.message || "Failed to reset password.");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/staff/login");
      }, 2500);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-xl">
      <div className="flex items-center gap-3.5 border-b border-border pb-6 mb-6">
        <div className="h-11 w-11 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
          <KeyRound className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground">
            Set New Password
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configure secure access credentials for your staff account
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive text-xs flex items-center gap-2.5 animate-in fade-in">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {success ? (
        <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs space-y-2 text-center animate-in fade-in">
          <CheckCircle2 className="h-6 w-6 mx-auto" />
          <p className="font-bold text-sm">Password Reset Successful!</p>
          <p className="text-[11px] opacity-90">
            Your credentials have been updated. Redirecting to staff login...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              New Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full min-h-11 pl-10 pr-12 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition font-medium"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-[11px] text-muted-foreground">Minimum 8 characters.</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Confirm New Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full min-h-11 pl-10 pr-12 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition font-medium"
              />
              <button
                type="button"
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <TurnstileWidget
              action="reset_password"
              onTokenChange={setTurnstileToken}
              resetSignal={turnstileReset}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-11 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 font-bold text-xs uppercase tracking-wider transition shadow-sm cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <span>Update Staff Password</span>
              )}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 pt-5 border-t border-border text-center text-xs text-muted-foreground">
        Remembered your password?{" "}
        <Link href="/staff/login" className="font-bold text-primary hover:underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}

export default function StaffResetPasswordPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/staff/login"
            className="inline-flex items-center gap-1.5 min-h-10 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Staff Login</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-[11px] font-bold tracking-wide uppercase">
            <ShieldCheck className="h-3 w-3" />
            Clearance Verification
          </div>
        </div>

        <Suspense
          fallback={
            <div className="rounded-3xl border border-border bg-card p-12 text-center text-xs text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
              Verifying security token...
            </div>
          }
        >
          <StaffResetPasswordForm />
        </Suspense>

        <p className="text-center text-[11px] font-mono text-muted-foreground">
          Single-use security token. Invalidated immediately upon password update.
        </p>
      </div>
    </div>
  );
}