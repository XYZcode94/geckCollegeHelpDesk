"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  History,
  Loader2,
  Search,
  ShieldAlert,
  UserCheck,
  XCircle,
} from "lucide-react";

interface AuditEntry {
  id: string;
  action: string;
  actorName: string | null;
  actorRole: string | null;
  note: string | null;
  changedFields: string[];
  createdAt: string;
}

interface ApplicationStatus {
  id: string;
  applicationRef: string;
  fullName: string;
  regNo: string;
  rollNo: string;
  email: string;
  department: string;
  currentSemester: number;
  profileImage: string | null;
  documents: { label: string; url: string; fileType?: string }[];
  status: string;
  displayStatus: string;
  flaggedFields: string[];
  staffRemarks: string | null;
  rejectionReason: string | null;
  reRegistrationBlocked: boolean;
  canEdit: boolean;
  accountCreated: boolean;
  nextAction: string;
  reviewedByName: string | null;
  reviewedAt: string | null;
  accountCreatedAt: string | null;
  submittedAt: string;
  updatedAt: string;
  history: AuditEntry[];
}

function statusBadgeMeta(displayStatus: string) {
  switch (displayStatus) {
    case "APPROVED":
      return {
        label: "Approved & Account Created",
        cls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
        Icon: CheckCircle2,
      };
    case "APPROVED_PENDING_ACCOUNT":
      return {
        label: "Approved (Finalizing Account)",
        cls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
        Icon: Clock,
      };
    case "UNDER_REVIEW":
      return {
        label: "Under Review",
        cls: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30",
        Icon: Clock,
      };
    case "NEEDS_CORRECTION":
      return {
        label: "Correction Required",
        cls: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
        Icon: AlertCircle,
      };
    case "REJECTED":
      return {
        label: "Rejected",
        cls: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30",
        Icon: XCircle,
      };
    case "CANCELLED":
      return {
        label: "Cancelled",
        cls: "bg-muted text-muted-foreground border-border",
        Icon: ShieldAlert,
      };
    default:
      return {
        label: "Pending Verification",
        cls: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
        Icon: Clock,
      };
  }
}

function formatDate(iso: string | null) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function StatusTrackerContent() {
  const searchParams = useSearchParams();
  const [applicationRef, setApplicationRef] = useState(
    (searchParams.get("ref") || "").toUpperCase()
  );
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [application, setApplication] = useState<ApplicationStatus | null>(null);

  const handleLookup = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    if (!applicationRef.trim() || !email.trim()) {
      setError("Please enter both your Application Reference ID and Email Address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/student/applications/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationRef: applicationRef.trim().toUpperCase(),
          email: email.trim().toLowerCase(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setApplication(null);
        setError(data.message || "Could not find a matching application.");
        return;
      }
      setApplication(data.application);
    } catch {
      setError("Network error while checking application status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const r = searchParams.get("ref");
    const em = searchParams.get("email");
    if (r && em) {
      void handleLookup();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const badge = application ? statusBadgeMeta(application.displayStatus) : null;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            href="/student/signup"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Registration
          </Link>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
            Track Registration Application
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Enter your Application Reference ID and registered email to check verification status.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleLookup}
        className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Application Reference ID
            </label>
            <input
              type="text"
              value={applicationRef}
              onChange={(e) => setApplicationRef(e.target.value.toUpperCase())}
              placeholder="APP-2026-XXXXXX"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Registered Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span>{loading ? "Checking Status..." : "Check Application Status"}</span>
        </button>
      </form>

      {application && badge && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                {application.profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={application.profileImage}
                    alt={application.fullName}
                    className="h-14 w-14 rounded-2xl object-cover border border-border"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-serif font-bold text-xl border border-primary/20">
                    {application.fullName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h2 className="text-lg font-bold text-foreground">{application.fullName}</h2>
                  <p className="text-xs font-mono text-muted-foreground">
                    {application.applicationRef} · {application.rollNo}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {application.department} · Semester {application.currentSemester}
                  </p>
                </div>
              </div>

              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${badge.cls}`}>
                <badge.Icon className="h-3.5 w-3.5" />
                {badge.label}
              </span>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-sm text-foreground">
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Next Action
              </div>
              {application.nextAction}
            </div>

            {(application.rejectionReason || application.staffRemarks) && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  {application.status === "REJECTED" ? "Rejection Reason" : "Staff Remarks"}
                </div>
                <p className="text-foreground">
                  {application.rejectionReason || application.staffRemarks}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-border">
              <div>
                <div className="text-muted-foreground">Submitted</div>
                <div className="font-semibold text-foreground mt-0.5">
                  {formatDate(application.submittedAt)}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Last Updated</div>
                <div className="font-semibold text-foreground mt-0.5">
                  {formatDate(application.updatedAt)}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Account Created</div>
                <div className="font-semibold text-foreground mt-0.5">
                  {application.accountCreated ? "Yes" : "Not yet"}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Editable</div>
                <div className="font-semibold text-foreground mt-0.5">
                  {application.canEdit ? "Yes" : "Locked"}
                </div>
              </div>
            </div>

            {application.accountCreated && (
              <Link
                href="/student/login"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <UserCheck className="h-4 w-4" />
                Sign In to Student Portal
              </Link>
            )}
          </div>

          {application.documents.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                Uploaded Documents
              </h3>
              <div className="space-y-2">
                {application.documents.map((doc, idx) => (
                  <a
                    key={idx}
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs font-semibold hover:border-primary/40"
                  >
                    <span>{doc.label}</span>
                    <span className="text-primary">Open →</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {application.history.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <History className="h-4 w-4 text-primary" />
                Application History
              </h3>
              <div className="space-y-2.5">
                {application.history.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-t border-border pt-2.5 first:border-t-0 first:pt-0 text-xs"
                  >
                    <div>
                      <span className="font-bold text-foreground">
                        {item.action.replace(/_/g, " ")}
                      </span>
                      {item.actorName && (
                        <span className="text-muted-foreground"> · {item.actorName}</span>
                      )}
                      {item.note && (
                        <p className="text-muted-foreground mt-0.5">{item.note}</p>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-muted-foreground shrink-0">
                      {formatDate(item.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}

export default function ApplicationStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-12 text-center text-sm text-muted-foreground">
          Loading application status tracker...
        </div>
      }
    >
      <StatusTrackerContent />
    </Suspense>
  );
}
