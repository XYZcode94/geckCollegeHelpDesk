"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Eye,
  EyeOff,
  Check,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { validatePassword } from "@/lib/passwordValidator";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Validate password using the shared utility
  const { isValid: isStrong, rules } = validatePassword(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("Missing or invalid reset token. Please request a new link.");
      return;
    }

    if (!isStrong) {
      setError("Please satisfy all password security requirements.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/student/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to reset password.");
      }

      setSuccess(true);

      // Redirect to student login
      setTimeout(() => {
        router.push("/student/login");
      }, 2000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="text-center space-y-4">
        <div className="p-3 bg-destructive/10 text-destructive w-fit mx-auto rounded-xl">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h2 className="text-lg font-bold text-foreground">Invalid Reset Link</h2>
        <p className="text-xs text-muted-foreground max-w-sm">
          No security token was found in your link. Please request a fresh password reset email.
        </p>
        <Link
          href="/student/forgot-password"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 underline"
        >
          Request new reset link <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="text-center py-6 space-y-3">
        <div className="p-3 bg-emerald-500/10 text-emerald-500 w-fit mx-auto rounded-xl">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h3 className="text-base font-bold text-foreground">Password Reset Successfully!</h3>
        <p className="text-xs text-muted-foreground">
          Redirecting you to the student login portal...
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-muted-foreground mb-1">
          New Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full min-h-11 p-2.5 pr-12 border border-border rounded-xl bg-background text-base sm:text-sm focus:border-indigo-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-0.5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground cursor-pointer"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-muted-foreground mb-1">
          Confirm New Password
        </label>
        <input
          type={showPassword ? "text" : "password"}
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full min-h-11 p-2.5 border border-border rounded-xl bg-background text-base sm:text-sm focus:border-indigo-600 focus:outline-none"
        />
      </div>

      {/* Dynamic Strength Checklist */}
      <div className="bg-muted/40 p-3 rounded-xl border border-border space-y-1.5 text-[11px]">
        <span className="font-bold text-muted-foreground block mb-1">
          Password requirements:
        </span>
        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-1.5">
          <span className={`flex items-center gap-1 ${rules.minLength ? "text-emerald-500 font-bold" : "text-muted-foreground"}`}>
            {rules.minLength ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />} 8+ characters
          </span>
          <span className={`flex items-center gap-1 ${rules.hasUppercase ? "text-emerald-500 font-bold" : "text-muted-foreground"}`}>
            {rules.hasUppercase ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />} 1 uppercase (A-Z)
          </span>
          <span className={`flex items-center gap-1 ${rules.hasLowercase ? "text-emerald-500 font-bold" : "text-muted-foreground"}`}>
            {rules.hasLowercase ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />} 1 lowercase (a-z)
          </span>
          <span className={`flex items-center gap-1 ${rules.hasNumber ? "text-emerald-500 font-bold" : "text-muted-foreground"}`}>
            {rules.hasNumber ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />} 1 number (0-9)
          </span>
          <span className={`flex items-center gap-1 min-[380px]:col-span-2 ${rules.hasSpecialChar ? "text-emerald-500 font-bold" : "text-muted-foreground"}`}>
            {rules.hasSpecialChar ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />} 1 special symbol (@$!%*?&#)
          </span>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !isStrong || password !== confirmPassword}
        className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 transition-colors disabled:opacity-50 shadow-sm cursor-pointer"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>Update Password</span>}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <div className="p-2 rounded-xl bg-indigo-600/10 text-indigo-600">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-foreground">Set New Password</h1>
            <p className="text-xs text-muted-foreground">Choose a secure password for your portal account</p>
          </div>
        </div>

        <Suspense fallback={<div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>}>
          <ResetPasswordForm />
        </Suspense>

        <div className="text-center pt-2 border-t border-border">
          <Link
            href="/student/login"
            className="inline-flex min-h-11 items-center px-2 text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 hover:underline"
          >
            Back to Student Login
          </Link>
        </div>
      </div>
    </div>
  );
}