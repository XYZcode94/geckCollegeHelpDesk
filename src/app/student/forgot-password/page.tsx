"use client";

import React, { useState } from "react";
import Link from "next/link";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import {
  Mail,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
  KeyRound,
  Sparkles,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const cleanEmail = email.trim().toLowerCase();

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, turnstileToken }),
      });

      let data: any = null;
      try {
        data = await res.json();
      } catch {
        throw new Error("Unable to parse server response. Please try again later.");
      }

      if (!res.ok || !data?.success) {
        setTurnstileReset((n) => n + 1);
        throw new Error(data?.message || "Failed to request password reset link.");
      }

      setMessage({
        type: "success",
        text: "Check your inbox! We've sent a reset link if your email is registered. Don't forget to check your spam folder.",
      });
      setEmail("");
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "An unexpected error occurred.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="mx-auto w-full max-w-md space-y-6">
        
        {/* Top Eyebrow & Institutional Identity */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/student/login"
            className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Login</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-[11px] font-bold tracking-wide uppercase shrink-0">
            <Sparkles className="h-3 w-3" />
            Account Recovery
          </div>
        </div>

        {/* Form Container */}
        <div className="rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-xl">
          <div className="flex items-center gap-3.5 border-b border-border pb-6 mb-6">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <KeyRound className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                Reset Password
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Enter your registered university email to receive a recovery link
              </p>
            </div>
          </div>

          {message && (
            <div
              role="alert"
              aria-live="polite"
              className={`mb-5 p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 animate-in fade-in duration-200 ${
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
              <span className="leading-relaxed">{message.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="student-email" className="text-xs font-bold text-foreground uppercase tracking-wider">
                Registered Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  id="student-email"
                  type="email"
                  required
                  disabled={loading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@geckishanganj.ac.in"
                  className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition shadow-xs disabled:opacity-60 disabled:cursor-not-allowed"
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                Ensure this is the primary email linked with your official university enrollment.
              </p>
            </div>

            <div className="pt-2">
              <TurnstileWidget
                action="forgot_password"
                onTokenChange={setTurnstileToken}
                resetSignal={turnstileReset}
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-bold text-xs uppercase tracking-wider transition shadow-xs cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span>Send Secure Reset Link</span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-border text-center text-xs text-muted-foreground">
            Remembered your credentials?{" "}
            <Link href="/student/login" className="inline-flex min-h-10 items-center px-1 font-bold text-primary hover:underline">
              Sign In
            </Link>
          </div>
        </div>

        {/* Security Notice */}
        <p className="text-center text-[11px] font-mono text-muted-foreground">
          Single-use cryptographic recovery tokens expire 15 minutes after issuance.
        </p>
      </div>
    </div>
  );
}