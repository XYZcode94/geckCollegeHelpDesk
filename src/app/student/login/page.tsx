"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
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
  Briefcase,
  LogOut,
} from "lucide-react";

// Role-to-dashboard route mapping dictionary for dynamic redirection
const ROLE_ROUTE_MAP: Record<string, string> = {
  HOD: "/staff/hod/dashboard",
  FACULTY: "/staff/faculty/dashboard",
  LIBRARIAN: "/staff/librarian/dashboard",
  WARDEN: "/staff/hostel/dashboard",
  HOSTEL_INCHARGE: "/staff/hostel/dashboard",
  MESS_INCHARGE: "/staff/hostel/dashboard",
  LAB_ASSISTANT: "/staff/lab/dashboard",
  REGISTRAR: "/staff/registrar/dashboard",
  DEAN: "/staff/dean/dashboard",
  CLERK: "/staff/registrar/dashboard",
  ACCOUNTANT: "/staff/accounts/dashboard",
  ACCOUNTANT_CLERK: "/staff/accounts/dashboard",
  GUARD: "/staff/security/dashboard",
  OTHER: "/staff/security/dashboard",
  STAFF: "/staff/dashboard",
  ADMIN: "/staff/dashboard",
};

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawFrom = searchParams.get("from");
  const safeRedirectUrl =
    rawFrom && rawFrom.startsWith("/") && !rawFrom.startsWith("//")
      ? rawFrom
      : "/student/profile";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Active staff check state to intercept session collision
  const [activeStaff, setActiveStaff] = useState<{ fullName: string; role: string } | null>(null);
  const [checkingStaff, setCheckingStaff] = useState(true);

  useEffect(() => {
    const staffStored = localStorage.getItem("staff_session");
    if (staffStored) {
      try {
        setActiveStaff(JSON.parse(staffStored));
      } catch {
        setActiveStaff({ fullName: "Staff Member", role: "STAFF" });
      }
    }
    setCheckingStaff(false);
  }, []);

  const handleStaffLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors on cleanup
    }
    localStorage.removeItem("staff_session");
    localStorage.removeItem("student_session");
    setActiveStaff(null);
    router.refresh();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Invalid credentials. Please verify your details.");
      }

      localStorage.removeItem("staff_session");
      localStorage.setItem("student_session", JSON.stringify(data.student));

      window.location.href = safeRedirectUrl;
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (checkingStaff) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin h-7 w-7 text-primary" />
      </div>
    );
  }

  // Intercept view if staff session is active
  if (activeStaff) {
    const targetDashboard = ROLE_ROUTE_MAP[activeStaff.role] || "/staff/dashboard";

    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
        <div className="mx-auto w-full max-w-md">
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl text-center space-y-5">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mx-auto">
              <Briefcase className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h1 className="text-lg font-bold font-serif">Active Staff Session Detected</h1>
              <p className="text-xs text-muted-foreground leading-relaxed">
                You are currently logged in as <span className="font-semibold text-foreground">{activeStaff.fullName}</span> ({activeStaff.role}). 
                Browsing the student portal requires signing out of your staff workspace first.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleStaffLogout}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-destructive hover:bg-destructive/90 text-destructive-foreground font-bold text-xs transition shadow-xs cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out of Staff Account</span>
              </button>

              <Link
                href={targetDashboard}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-border bg-card hover:bg-muted/60 font-semibold text-xs transition"
              >
                <span>Return to Staff Workspace</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="mx-auto w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Building2 className="h-3.5 w-3.5 text-primary" />
            <span>Government Engineering College</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-[11px] font-bold tracking-wide uppercase">
            <Sparkles className="h-3 w-3" />
            Portal Access
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl">
          <div className="flex items-center gap-3.5 border-b border-border pb-6 mb-6">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground">Student Sign In</h1>
              <p className="text-xs text-muted-foreground mt-0.5">Access your academic records, schedules & services</p>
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
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Roll No / Reg No / Email"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition shadow-xs"
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                You can use your Roll Number, Registration Number, or registered Email.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Password *
                </label>
                <Link
                  href="/student/forgot-password"
                  className="text-[11px] font-bold text-primary hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-bold text-xs uppercase tracking-wider transition shadow-xs cursor-pointer"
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
              href={`/student/signup?from=${encodeURIComponent(safeRedirectUrl)}`}
              className="font-bold text-primary hover:underline inline-flex items-center gap-1"
            >
              Enroll here
            </Link>
          </div>
        </div>

        <p className="text-center text-[11px] font-mono text-muted-foreground mt-6">
          Protected by role-based session tokens & encrypted database credentials.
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