"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";

interface ChangePhoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPhone?: string | null;
  isCurrentlyVerified?: boolean;
  onPhoneUpdated: (newPhone: string) => void;
}

function normalizeDisplayPhone(raw: string): { valid: boolean; display: string; message?: string } {
  const cleaned = raw.trim().replace(/[\s\-()]/g, "");
  const digits = cleaned.replace(/\D/g, "");
  if (/^\d{10}$/.test(digits)) {
    return { valid: true, display: `+91${digits}` };
  }
  if (/^91\d{10}$/.test(digits)) {
    return { valid: true, display: `+${digits}` };
  }
  if (/^0\d{10}$/.test(digits)) {
    return { valid: true, display: `+91${digits.slice(1)}` };
  }
  if (/^\+?\d{10,13}$/.test(cleaned)) {
    return { valid: true, display: cleaned.startsWith("+") ? cleaned : `+${digits}` };
  }
  return { valid: false, display: "", message: "Enter a valid 10-digit mobile number." };
}

export function ChangePhoneModal({
  isOpen,
  onClose,
  currentPhone,
  isCurrentlyVerified = false,
  onPhoneUpdated,
}: ChangePhoneModalProps) {
  const [step, setStep] = useState<"ENTER_PHONE" | "ENTER_OTP">("ENTER_PHONE");
  const [newPhone, setNewPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStep("ENTER_PHONE");
    setNewPhone(currentPhone || "");
    setCurrentPassword("");
    setOtp("");
    setError(null);
    setSuccessMsg(null);
    return () => {
      setCurrentPassword("");
      setOtp("");
    };
  }, [isOpen, currentPhone]);

  if (!isOpen) return null;

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const normalized = normalizeDisplayPhone(newPhone);
    if (!normalized.valid) {
      setError(normalized.message || "Enter a valid mobile number.");
      return;
    }
    if (!currentPassword) {
      setError("Enter your current password to confirm this change.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/student/phone/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newPhone: normalized.display,
          currentPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Unable to send WhatsApp verification code.");
      }

      setCurrentPassword("");
      setNewPhone(data.phone || normalized.display);
      setStep("ENTER_OTP");
      setSuccessMsg(data.message || `WhatsApp OTP sent to ${normalized.display}.`);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to send WhatsApp OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalized = normalizeDisplayPhone(newPhone);
    const cleanOtp = otp.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!normalized.valid) {
      setError(normalized.message || "Enter a valid mobile number.");
      return;
    }
    if (!/^[A-Z0-9]{6}$/.test(cleanOtp)) {
      setError("Enter the 6-character OTP (letters & numbers) sent on WhatsApp.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/student/phone/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newPhone: normalized.display,
          otp: cleanOtp,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Invalid or expired verification code.");
      }

      onPhoneUpdated(data.student?.phone || normalized.display);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-2xl space-y-4"
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-border sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif text-lg font-bold text-foreground">
                {currentPhone
                  ? isCurrentlyVerified
                    ? "Change Phone Number"
                    : "Verify / Change Phone"
                  : "Add & Verify Phone"}
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Protected by password &amp; WhatsApp OTP
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="shrink-0 h-8 w-8 flex items-center justify-center rounded-full bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? (
          <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-xl flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        ) : null}

        {successMsg && step === "ENTER_OTP" ? (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 text-xs rounded-xl flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        ) : null}

        {step === "ENTER_PHONE" ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="tel"
                  required
                  autoFocus
                  value={newPhone}
                  onChange={(e) => {
                    setNewPhone(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="10-digit WhatsApp number"
                  className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground font-mono focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                Current Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Confirm your current password"
                  className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-11 rounded-xl border border-border text-xs font-semibold text-muted-foreground hover:bg-muted transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-primary-foreground hover:opacity-90 disabled:opacity-50 transition shadow-sm cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>Send OTP</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                Enter 6-Character WhatsApp OTP
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  inputMode="text"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  autoFocus
                  placeholder="A7K9M2"
                  value={otp}
                  onChange={(e) => {
                    setOtp(
                      e.target.value
                        .toUpperCase()
                        .replace(/[^A-Z0-9]/g, "")
                        .slice(0, 6)
                    );
                    if (error) setError(null);
                  }}
                  className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border-2 border-primary/40 bg-background text-base font-mono uppercase tracking-[8px] text-center focus:border-primary focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                Sent via WhatsApp to{" "}
                <strong className="font-mono text-foreground">{newPhone}</strong>. Mix of letters &amp; numbers (case-insensitive).
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep("ENTER_PHONE");
                  setCurrentPassword("");
                  setOtp("");
                  setError(null);
                }}
                className="flex-1 min-h-11 rounded-xl border border-border text-xs font-semibold text-muted-foreground hover:bg-muted transition cursor-pointer"
              >
                Change Number
              </button>
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-primary-foreground hover:opacity-90 disabled:opacity-50 transition shadow-sm cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Verify &amp; Save</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
