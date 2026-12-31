"use client";

import React, { useCallback, useState } from "react";
import { useClearSecretOnLeave } from "@/hooks/useClearSecretOnLeave";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import Link from "next/link";
import { ShieldAlert, Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
          turnstileToken,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setTurnstileReset((n) => n + 1);
        throw new Error(data.message || "Invalid administrative credentials.");
      }

      if (data.admin) {
        localStorage.setItem("admin_profile", JSON.stringify(data.admin));
      }

      clearPassword();
      window.location.href = "/admin";
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 selection:bg-primary/20">
      <div className="mx-auto w-full max-w-md space-y-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 py-2 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors mb-1"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to College Main Portal</span>
        </Link>

        <div className="rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-xl space-y-6 backdrop-blur-md">
          {/* Header with Warm Theme Accent */}
          <div className="flex items-center gap-3.5 border-b border-border pb-5">
            <div className="h-11 w-11 rounded-2xl bg-accent border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">Super Admin Portal</h1>
              <p className="text-xs text-muted-foreground mt-0.5">Government Engineering College</p>
            </div>
          </div>

          {/* Dynamic Error State */}
          {error && (
            <div className="p-3.5 rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive text-xs font-medium animate-in fade-in duration-200">
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Admin Email or ID *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  spellCheck={false}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin@gec.ac.in or EMP-ADMIN-001"
                  className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-base sm:text-xs placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full min-h-11 pl-10 pr-12 py-2.5 rounded-xl border border-border bg-background text-foreground text-base sm:text-xs placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <TurnstileWidget
              action="admin_login"
              onTokenChange={setTurnstileToken}
              resetSignal={turnstileReset}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-11 flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-[0.98] disabled:opacity-50 transition-all shadow-sm cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying Authorization...</span>
                </>
              ) : (
                <>
                  <span>Unlock Admin Console</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
            <div className="text-right">
              <Link
                href="/admin/forgot-password"
                className="inline-flex min-h-10 items-center px-1 text-xs font-semibold text-primary hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
          </form>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-muted-foreground px-2 pt-2">
          <Link href="/staff/login" className="inline-flex min-h-11 items-center px-1 hover:text-primary underline transition">
            Staff Portal
          </Link>
          <Link href="/student/login" className="inline-flex min-h-11 items-center px-1 hover:text-primary underline transition">
            Student Portal
          </Link>
        </div>
      </div>
    </div>
  );
}