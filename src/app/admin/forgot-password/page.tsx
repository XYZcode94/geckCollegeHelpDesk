"use client";

import { useState } from "react";
import Link from "next/link";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
} from "lucide-react";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch("/api/admin/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), turnstileToken }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        setTurnstileReset((n) => n + 1);
        throw new Error(data.message || "Unable to request a reset link.");
      }

      setMessage({
        type: "success",
        text: data.message,
      });
      setEmail("");
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to request a reset link.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <Link
          href="/admin/login"
          className="inline-flex min-h-11 items-center gap-1.5 py-2 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Admin Login
        </Link>

        <div className="rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-3.5 border-b border-border pb-5">
            <div className="h-11 w-11 rounded-2xl bg-accent border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <KeyRound className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Admin Account Recovery</h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Request a secure password reset link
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
              role="status"
            >
              {message.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-recovery-email"
                className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1"
              >
                Registered Admin Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  id="admin-recovery-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@gec.ac.in"
                  className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-base sm:text-sm placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <TurnstileWidget
              action="forgot_password"
              onTokenChange={setTurnstileToken}
              resetSignal={turnstileReset}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-11 flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-50 transition-all shadow-sm cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending Request...
                </>
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <ShieldCheck className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-[11px] leading-relaxed text-center text-muted-foreground">
            If the email belongs to an active Admin account, reset instructions will be sent.
            Links expire after 15 minutes.
          </p>
        </div>
      </div>
    </div>
  );
}
