"use client";

import React, { useEffect, useState } from "react";
import { Mail, KeyRound, Loader2, CheckCircle2, AlertCircle, X, ArrowRight } from "lucide-react";

interface ChangeEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentEmail: string;
  onEmailUpdated: (newEmail: string) => void;
}

export function ChangeEmailModal({
  isOpen,
  onClose,
  currentEmail,
  onEmailUpdated,
}: ChangeEmailModalProps) {
  const [step, setStep] = useState<"ENTER_EMAIL" | "ENTER_OTP">("ENTER_EMAIL");
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setStep("ENTER_EMAIL");
    setNewEmail("");
    setCurrentPassword("");
    setOtp("");
    setError(null);
    setSuccessMsg(null);
    return () => {
      setCurrentPassword("");
      setOtp("");
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const targetEmail = newEmail.trim().toLowerCase();
    const activeEmail = currentEmail.trim().toLowerCase();

    if (!targetEmail || !targetEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (targetEmail === activeEmail) {
      setError("New email cannot be the same as your current email.");
      return;
    }

    if (!currentPassword) {
      setError("Please enter your current password to confirm this change.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/student/email/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentEmail: activeEmail,
          newEmail: targetEmail,
          currentPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to send verification code.");
      }

      setCurrentPassword("");
      setStep("ENTER_OTP");
      setSuccessMsg(`OTP sent to ${targetEmail}`);
    } catch (err: any) {
      setError(err.message || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const targetEmail = newEmail.trim().toLowerCase();
    const activeEmail = currentEmail.trim().toLowerCase();
    const cleanOtp = otp.trim();

    if (cleanOtp.length !== 6) {
      setError("Please enter the full 6-digit OTP code.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/student/email/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentEmail: activeEmail,
          newEmail: targetEmail,
          otp: cleanOtp,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Invalid or expired OTP.");
      }

      // 1. Notify parent page with the verified new email
      onEmailUpdated(targetEmail);

      // 2. Reset modal state and close
      setStep("ENTER_EMAIL");
      setNewEmail("");
      setCurrentPassword("");
      setOtp("");
      setError(null);
      setSuccessMsg(null);
      onClose();
    } catch (err: any) {
      setError(err.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep("ENTER_EMAIL");
    setNewEmail("");
    setCurrentPassword("");
    setOtp("");
    setError(null);
    setSuccessMsg(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl p-4 sm:p-7 w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain shadow-2xl space-y-5 text-foreground">

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0">
              <Mail className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-foreground">Update Registered Email</h3>
              <p className="text-[11px] text-muted-foreground">Requires 6-digit OTP confirmation</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={handleClose}
            className="shrink-0 h-10 w-10 sm:h-8 sm:w-8 flex items-center justify-center hover:bg-muted rounded-xl transition-colors text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Feedback Alerts */}
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && !error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Step 1: Input New Email */}
        {step === "ENTER_EMAIL" && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Current Registered Email
              </label>
              <input
                type="text"
                disabled
                value={currentEmail}
                className="w-full min-h-11 sm:min-h-10 p-2.5 border border-border rounded-xl bg-muted/40 text-base sm:text-xs font-mono text-muted-foreground cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                New Email Address
              </label>
              <input
                type="email"
                required
                placeholder="student@example.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full min-h-11 sm:min-h-10 p-2.5 border border-border rounded-xl bg-background text-base sm:text-xs text-foreground focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="Confirm your current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full min-h-11 sm:min-h-10 p-2.5 border border-border rounded-xl bg-background text-base sm:text-xs text-foreground focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 transition-colors disabled:opacity-50 shadow-sm cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>Send Verification Code</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 2: Input 6-Digit OTP */}
        {step === "ENTER_OTP" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Enter 6-Character Verification Code
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  inputMode="text"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  placeholder="A7K9M2"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
                  className="w-full min-h-11 pl-9 pr-3 py-2.5 border border-border rounded-xl bg-background text-base sm:text-sm font-mono uppercase tracking-widest text-center focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5 break-words">
                Check your inbox for the code sent to <strong className="text-foreground break-all">{newEmail}</strong>.
              </p>
            </div>

            <div className="flex flex-col-reverse min-[360px]:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep("ENTER_EMAIL");
                  setCurrentPassword("");
                  setOtp("");
                  setError(null);
                }}
                className="flex-1 min-h-11 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-muted-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                Change Email
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 min-h-11 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 transition-colors disabled:opacity-50 shadow-sm cursor-pointer"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>Verify & Save</span>}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}