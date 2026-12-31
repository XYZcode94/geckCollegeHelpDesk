"use client";

import React, { useState } from "react";
import Link from "next/link";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import { Mail, Loader2, AlertTriangle, CheckCircle2, ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";

export default function StaffForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/staff/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), turnstileToken }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setTurnstileReset((n) => n + 1);
        throw new Error(data.message || "Failed to request password reset link.");
      }

      setMessage({
        type: "success",
        text: "Recovery link dispatched. If an active staff account is associated with this email, you will receive instructions shortly.",
      });
      setEmail("");
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="mx-auto w-full max-w-md space-y-6">
        
        {/* Top Navigation & Role Tag */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/staff/login"
            className="inline-flex items-center gap-1.5 min-h-10 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Staff Portal Login</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-[11px] font-bold tracking-wide uppercase">
            <ShieldCheck className="h-3 w-3" />
            Personnel Clearance
          </div>
        </div>

        {/* Card Container */}
        <div className="rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-xl">
          <div className="flex items-center gap-3.5 border-b border-border pb-6 mb-6">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <KeyRound className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground">
                Staff Account Recovery
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Enter your institutional employee email to reset access credentials
              </p>
            </div>
          </div>

          {message && (
            <div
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
              <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                Official Staff Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="faculty@geckishanganj.ac.in"
                  className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition shadow-xs font-mono"
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                Use your official college personnel email address registered in the database.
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
                  <span>Send Staff Reset Token</span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-border text-center text-xs text-muted-foreground">
            Remembered your password?{" "}
            <Link href="/staff/login" className="font-bold text-primary hover:underline">
              Back to Sign In
            </Link>
          </div>
        </div>

        {/* Security Notice */}
        <p className="text-center text-[11px] font-mono text-muted-foreground">
          Institutional access tokens expire in 15 minutes. Unrecognized requests are logged.
        </p>
      </div>
    </div>
  );
}