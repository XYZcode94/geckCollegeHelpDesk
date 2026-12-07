"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldAlert,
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

export default function StaffSetPasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const { isValid: isStrong, rules } = useMemo(
    () => validatePassword(newPassword),
    [newPassword]
  );

  const handleCancel = async () => {
    await fetch("/api/staff/clear-temp", { method: "POST" }).catch(() => null);
    localStorage.clear();
    sessionStorage.clear();
    router.replace("/staff/login");
  };

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isStrong) {
      setError("Please satisfy all password security requirements.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password cannot be the same as your temporary password.");
      return;
    }

    setLoading(true);
    try {
      // 1. Retrieve the provisional token saved during login
      const clientTempToken = sessionStorage.getItem("staff_temp_token");

      // 2. Transmit both credentials and token payload
      const res = await fetch("/api/staff/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newPassword,
          tempToken: clientTempToken || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update password.");
      }

      // 3. Purge the temporary token from browser storage
      sessionStorage.removeItem("staff_temp_token");

      setSuccess(true);
      if (data.staff) {
        localStorage.setItem("staff_session", JSON.stringify(data.staff));
      }

      // 4. Resolve destination and replace route history
      const destination = data.redirectUrl || "/staff/dashboard";
      setTimeout(() => {
        router.replace(destination);
        router.refresh();
      }, 1000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3.5 border-b border-border pb-5">
            <div className="h-11 w-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">Set Permanent Password</h1>
              <p className="text-xs text-muted-foreground mt-0.5">First-time account security initialization</p>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl border border-destructive/20 bg-destructive/10 text-destructive text-xs font-semibold flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="text-center py-6 space-y-3">
              <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
              <h3 className="text-base font-bold text-foreground">Password Secured!</h3>
              <p className="text-xs text-muted-foreground">Redirecting to your departmental desk...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Temporary Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type={showCurrent ? "text" : "password"}
                    required
                    disabled={loading}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter the password received in email"
                    className="w-full min-h-11 pl-10 pr-12 py-2.5 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary transition disabled:opacity-60"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={showCurrent ? "Hide temporary password" : "Show temporary password"}
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  New Permanent Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type={showNew ? "text" : "password"}
                    required
                    disabled={loading}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 characters with symbol & number"
                    className="w-full min-h-11 pl-10 pr-12 py-2.5 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary transition disabled:opacity-60"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={showNew ? "Hide new password" : "Show new password"}
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Confirm Permanent Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type={showConfirm ? "text" : "password"}
                    required
                    disabled={loading}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full min-h-11 pl-10 pr-12 py-2.5 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary transition disabled:opacity-60"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Requirement Checklist */}
              <div className="bg-muted/40 p-3 rounded-2xl border border-border space-y-1.5 text-[11px] font-mono">
                <span className="font-bold font-sans text-foreground text-[10px] uppercase block mb-1">
                  Password Requirements:
                </span>
                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-1.5">
                  <span
                    className={`flex items-center gap-1 ${
                      rules.minLength ? "text-emerald-500 font-bold" : "text-muted-foreground"
                    }`}
                  >
                    {rules.minLength ? <Check className="h-3.5 w-3.5 shrink-0" /> : <X className="h-3.5 w-3.5 shrink-0" />} 8+ characters
                  </span>
                  <span
                    className={`flex items-center gap-1 ${
                      rules.hasUppercase ? "text-emerald-500 font-bold" : "text-muted-foreground"
                    }`}
                  >
                    {rules.hasUppercase ? <Check className="h-3.5 w-3.5 shrink-0" /> : <X className="h-3.5 w-3.5 shrink-0" />} 1 uppercase (A-Z)
                  </span>
                  <span
                    className={`flex items-center gap-1 ${
                      rules.hasLowercase ? "text-emerald-500 font-bold" : "text-muted-foreground"
                    }`}
                  >
                    {rules.hasLowercase ? <Check className="h-3.5 w-3.5 shrink-0" /> : <X className="h-3.5 w-3.5 shrink-0" />} 1 lowercase (a-z)
                  </span>
                  <span
                    className={`flex items-center gap-1 ${
                      rules.hasNumber ? "text-emerald-500 font-bold" : "text-muted-foreground"
                    }`}
                  >
                    {rules.hasNumber ? <Check className="h-3.5 w-3.5 shrink-0" /> : <X className="h-3.5 w-3.5 shrink-0" />} 1 number (0-9)
                  </span>
                  <span
                    className={`flex items-center gap-1 min-[360px]:col-span-2 ${
                      rules.hasSpecialChar ? "text-emerald-500 font-bold" : "text-muted-foreground"
                    }`}
                  >
                    {rules.hasSpecialChar ? <Check className="h-3.5 w-3.5 shrink-0" /> : <X className="h-3.5 w-3.5 shrink-0" />} 1 special symbol (@$!%*?&#)
                  </span>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={loading || !isStrong || newPassword !== confirmPassword}
                  className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:opacity-90 disabled:opacity-50 transition cursor-pointer shadow-xs"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <span>Update &amp; Enter Dashboard</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={loading}
                  className="w-full min-h-11 py-2 text-center text-xs text-muted-foreground hover:text-foreground font-semibold transition cursor-pointer"
                >
                  Cancel &amp; Return to Login
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}