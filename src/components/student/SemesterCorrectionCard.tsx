"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flag,
  GraduationCap,
  Loader2,
  X,
  XCircle,
} from "lucide-react";

interface CorrectionItem {
  id: string;
  currentSemester: number;
  requestedSemester: number;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  adminRemarks: string | null;
  reviewedByName: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

interface Props {
  department: string;
  admissionYear?: number | null;
  academicYear?: string | null;
  currentSemester: number;
  onProfileSync?: () => void;
}

export function SemesterCorrectionCard({
  department,
  admissionYear,
  academicYear,
  currentSemester,
  onProfileSync,
}: Props) {
  const [requests, setRequests] = useState<CorrectionItem[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [requestedSemester, setRequestedSemester] = useState<number>(
    currentSemester < 8 ? currentSemester + 1 : 1
  );
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadCorrections = useCallback(async () => {
    try {
      const res = await fetch("/api/student/semester-correction", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (json.success) {
        setRequests(Array.isArray(json.requests) ? json.requests : []);
        if (json.activeSession) setActiveSession(json.activeSession);
        if (
          json.student?.currentSemester &&
          json.student.currentSemester !== currentSemester &&
          onProfileSync
        ) {
          onProfileSync();
        }
      }
    } catch {
      // ignore transient network errors on passive status sync
    } finally {
      setLoading(false);
    }
  }, [currentSemester, onProfileSync]);

  useEffect(() => {
    let active = true;
    fetch("/api/student/semester-correction", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.success) return;
        setRequests(Array.isArray(json.requests) ? json.requests : []);
        if (json.activeSession) setActiveSession(json.activeSession);
        if (
          json.student?.currentSemester &&
          json.student.currentSemester !== currentSemester &&
          onProfileSync
        ) {
          onProfileSync();
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentSemester, onProfileSync]);

  const hasPending = requests.some((r) => r.status === "PENDING");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/student/semester-correction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestedSemester,
          reason: reason.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Unable to submit semester correction.");
      }
      setModalOpen(false);
      setReason("");
      setFeedback({
        type: "success",
        text: json.message || "Report submitted for administrator verification.",
      });
      await loadCorrections();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to submit report.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-border space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
            <GraduationCap className="h-3.5 w-3.5 text-primary" />
            <span>Academic Progression Verification</span>
          </div>
          <p className="text-[11px] text-muted-foreground">
            {department} · {admissionYear ? `${admissionYear} Batch` : academicYear || "Batch"} ·
            Current: <strong className="text-foreground">Semester {currentSemester}</strong>
            {activeSession ? ` (${activeSession})` : ""}
          </p>
        </div>

        <button
          type="button"
          disabled={hasPending}
          onClick={() => {
            setFeedback(null);
            setRequestedSemester(currentSemester < 8 ? currentSemester + 1 : 1);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-muted/40 hover:bg-muted text-xs font-bold text-foreground transition cursor-pointer disabled:opacity-50"
        >
          <Flag className="h-3.5 w-3.5 text-amber-500" />
          <span>{hasPending ? "Correction Pending Review" : "Report Incorrect Semester"}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-3 py-2 text-xs flex items-center gap-2 ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {!loading && requests.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Semester Correction Status History
          </p>
          {requests.slice(0, 4).map((req) => (
            <div
              key={req.id}
              className="rounded-xl border border-border/80 bg-muted/20 p-3 text-xs space-y-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-foreground">
                  Reported Sem {req.currentSemester} → Sem {req.requestedSemester}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    req.status === "APPROVED"
                      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                      : req.status === "REJECTED"
                        ? "bg-destructive/10 text-destructive border-destructive/20"
                        : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                  }`}
                >
                  {req.status === "APPROVED" ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : req.status === "REJECTED" ? (
                    <XCircle className="h-3 w-3" />
                  ) : (
                    <Clock className="h-3 w-3" />
                  )}
                  <span>{req.status}</span>
                </span>
              </div>
              <p className="text-muted-foreground">{req.reason}</p>
              {req.adminRemarks && (
                <p className="text-[11px] text-foreground/90">
                  <strong>Remark:</strong> {req.adminRemarks}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-foreground">
                Report Incorrect Semester
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              Official records cannot be edited directly by students. Submit your expected
              semester below so the Webmaster or Admin can verify and update your record.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">
                Expected Official Semester *
              </label>
              <select
                value={requestedSemester}
                onChange={(e) => setRequestedSemester(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm font-mono"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8]
                  .filter((s) => s !== currentSemester)
                  .map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">
                Explanation / Supporting Reason *
              </label>
              <textarea
                required
                minLength={10}
                maxLength={1000}
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain your admission batch, lateral entry / backlog / promotion status..."
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-xs resize-none"
              />
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-border text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Submit Report</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
