"use client";

import React, { useState, Suspense } from "react";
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
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Invalid credentials.");
      }

      if (data.user) {
        localStorage.setItem("staff_session", JSON.stringify(data.user));
      }

      let destination = data.redirectUrl || "/staff/dashboard";
      if (data.mustChangePassword) {
        destination = "/staff/set-password";
      } else if (
        redirectTarget &&
        redirectTarget.startsWith("/staff") &&
        !redirectTarget.startsWith("//")
      ) {
        destination = redirectTarget;
      }

      router.refresh();
      router.push(destination);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl">
      {/* Header with Warm Orange Tile */}
      <div className="flex items-center gap-3.5 border-b border-border pb-6 mb-6">
        <div className="h-12 w-12 rounded-2xl bg-accent border border-primary/20 flex items-center justify-center text-primary shadow-xs">
          <Briefcase className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground">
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
        {/* Email or Employee ID */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Official Email or Employee ID *
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              required
              autoComplete="username"
              spellCheck={false}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. hod.cse@college.edu.in or EMP-HOD-CSE"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition font-medium"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Password *
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-primary hover:underline transition"
            >
              Trouble logging in?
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
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Primary Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.99] disabled:opacity-50 font-bold text-xs uppercase tracking-wider transition shadow-sm cursor-pointer"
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
        {/* Navigation Breadcrumb */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors mb-2"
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

        {/* Alternate Portals Links */}
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground px-2 pt-2">
          <Link
            href="/student/login"
            className="hover:text-primary underline transition"
          >
            Student Portal
          </Link>
          <Link
            href="/admin/login"
            className="hover:text-primary underline transition"
          >
            Super Admin Console
          </Link>
        </div>
      </div>
    </div>
  );
}