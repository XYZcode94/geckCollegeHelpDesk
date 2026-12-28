"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  ShieldCheck,
  Unlock,
  XCircle,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { useConfirm } from "@/components/ui/ConfirmDialog";

interface AuditEntry {
  id: string;
  action: string;
  actorName: string | null;
  actorRole: string | null;
  note: string | null;
  changedFields: string[];
  createdAt: string;
}

interface PendingAppRecord {
  id: string;
  applicationRef: string;
  fullName: string;
  regNo: string;
  rollNo: string;
  email: string;
  phone: string | null;
  gender: string;
  department: string;
  admissionType: string;
  admissionYear: number;
  currentSemester: number;
  residenceType: string;
  hostelName: string | null;
  profileImage: string | null;
  documents: { label: string; url: string; fileType?: string }[];
  status: string;
  displayStatus: string;
  staffRemarks: string | null;
  rejectionReason: string | null;
  reRegistrationBlocked: boolean;
  accountCreated: boolean;
  submittedAt: string;
  updatedAt: string;
  history: AuditEntry[];
}

interface Summary {
  pending: number;
  underReview: number;
  needsCorrection: number;
  approved: number;
  rejected: number;
  cancelled: number;
  total: number;
}

const STATUS_TABS = [
  { key: "ALL", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "UNDER_REVIEW", label: "Under Review" },
  { key: "NEEDS_CORRECTION", label: "Needs Correction" },
  { key: "APPROVED", label: "Approved" },
  { key: "REJECTED", label: "Rejected" },
  { key: "CANCELLED", label: "Cancelled" },
];

export function ApplicationsReviewPanel() {
  const toast = useToast();
  const confirm = useConfirm();
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [applications, setApplications] = useState<PendingAppRecord[]>([]);
  const [summary, setSummary] = useState<Summary>({
    pending: 0,
    underReview: 0,
    needsCorrection: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    total: 0,
  });
  const [selected, setSelected] = useState<PendingAppRecord | null>(null);
  const [noteInput, setNoteInput] = useState("");

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status: statusFilter });
      if (search.trim()) qs.set("search", search.trim());
      const res = await fetch(`/api/staff/applications?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || "Failed to load applications.");
        return;
      }
      setApplications(data.applications || []);
      setSummary(data.summary || summary);
      if (selected) {
        const refreshed = (data.applications || []).find(
          (a: PendingAppRecord) => a.id === selected.id
        );
        if (refreshed) setSelected(refreshed);
      }
    } catch {
      toast.error("Network error while loading applications.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, search]);

  useEffect(() => {
    void fetchApplications();
  }, [fetchApplications]);

  const runAction = async (
    app: PendingAppRecord,
    action:
      | "START_REVIEW"
      | "NEEDS_CORRECTION"
      | "APPROVE"
      | "REJECT"
      | "CANCEL"
      | "RESTRICTION_CLEARED"
      | "RETRY_EMAIL"
  ) => {
    if (action === "REJECT" && noteInput.trim().length < 5) {
      toast.error("Please enter a rejection reason (at least 5 characters).");
      return;
    }
    if (action === "NEEDS_CORRECTION" && noteInput.trim().length < 5) {
      toast.error("Please describe what needs correction (at least 5 characters).");
      return;
    }

    if (action === "APPROVE") {
      const ok = await confirm({
        title: "Approve & Create Student Account",
        description: `Create an active Student account for ${app.fullName} (${app.rollNo}) from ${app.applicationRef}?`,
        confirmLabel: "Approve & Create Account",
      });
      if (!ok) return;
    } else if (action === "REJECT") {
      const ok = await confirm({
        title: "Reject Application",
        description: `Reject ${app.applicationRef}? No account will be created, and re-registration with this Roll No or Email will be blocked until cleared.`,
        confirmLabel: "Reject Application",
        variant: "danger",
      });
      if (!ok) return;
    }

    setBusyId(app.id);
    try {
      const res = await fetch("/api/staff/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: app.id,
          action,
          note: noteInput.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || "Action failed.");
        return;
      }
      toast.success(data.message || "Updated successfully.");
      setNoteInput("");
      if (data.application) setSelected(data.application);
      void fetchApplications();
    } catch {
      toast.error("Network error while updating application.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((t) => {
            const active = statusFilter === t.key;
            const count =
              t.key === "ALL"
                ? summary.total
                : t.key === "PENDING"
                  ? summary.pending
                  : t.key === "UNDER_REVIEW"
                    ? summary.underReview
                    : t.key === "NEEDS_CORRECTION"
                      ? summary.needsCorrection
                      : t.key === "APPROVED"
                        ? summary.approved
                        : t.key === "REJECTED"
                          ? summary.rejected
                          : summary.cancelled;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setStatusFilter(t.key)}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold cursor-pointer transition ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref, name, roll..."
              className="rounded-xl border border-border bg-card pl-8 pr-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <button
            type="button"
            onClick={() => void fetchApplications()}
            className="rounded-xl border border-border bg-card p-2 text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Refresh applications"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {loading && applications.length === 0 ? (
        <div className="flex items-center justify-center py-12 text-sm text-muted-foreground gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading registration applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No applications match the selected filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-4">
          <div className="space-y-2.5">
            {applications.map((app) => {
              const active = selected?.id === app.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    setSelected(app);
                    setNoteInput("");
                  }}
                  className={`w-full text-left rounded-2xl border p-3.5 transition cursor-pointer ${
                    active
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {app.profileImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={app.profileImage}
                        alt={app.fullName}
                        className="h-11 w-11 rounded-xl object-cover border border-border shrink-0"
                      />
                    ) : (
                      <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
                        {app.fullName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-foreground truncate">
                          {app.fullName}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-muted text-foreground shrink-0">
                          {app.status.replace(/_/g, " ")}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-muted-foreground truncate">
                        {app.applicationRef} · {app.rollNo}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {app.department} · Sem {app.currentSemester}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 space-y-4 h-fit">
            {!selected ? (
              <div className="py-12 text-center text-sm text-muted-foreground">
                Select an application to inspect photo, documents, and audit history.
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  {selected.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selected.profileImage}
                      alt={selected.fullName}
                      className="h-16 w-16 rounded-2xl object-cover border border-border"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xl">
                      {selected.fullName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-foreground truncate">
                      {selected.fullName}
                    </h3>
                    <p className="text-xs font-mono text-muted-foreground">
                      {selected.applicationRef}
                    </p>
                    <p className="text-xs text-muted-foreground">{selected.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-muted/40 rounded-xl p-3 border border-border">
                  <div>
                    <span className="text-muted-foreground">Reg No:</span>{" "}
                    <strong className="font-mono">{selected.regNo}</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Roll No:</span>{" "}
                    <strong className="font-mono">{selected.rollNo}</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Phone:</span>{" "}
                    <strong>{selected.phone || "—"}</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Account:</span>{" "}
                    <strong>{selected.accountCreated ? "Created" : "Not created"}</strong>
                  </div>
                </div>

                {selected.documents.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Uploaded Documents
                    </div>
                    {selected.documents.map((doc, idx) => (
                      <a
                        key={idx}
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold hover:border-primary/40"
                      >
                        <span className="truncate">{doc.label}</span>
                        <ExternalLink className="h-3.5 w-3.5 text-primary shrink-0" />
                      </a>
                    ))}
                  </div>
                )}

                <textarea
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  rows={2}
                  placeholder="Staff remarks / mandatory rejection or correction reason..."
                  className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                />

                <div className="flex flex-wrap gap-2">
                  {selected.status === "PENDING" && (
                    <button
                      type="button"
                      disabled={busyId === selected.id}
                      onClick={() => void runAction(selected, "START_REVIEW")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                    >
                      <Clock className="h-3.5 w-3.5" /> Start Review
                    </button>
                  )}
                  {selected.status !== "APPROVED" && selected.status !== "REJECTED" && selected.status !== "CANCELLED" && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === selected.id}
                        onClick={() => void runAction(selected, "NEEDS_CORRECTION")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                      >
                        <AlertCircle className="h-3.5 w-3.5" /> Request Correction
                      </button>
                      <button
                        type="button"
                        disabled={busyId === selected.id}
                        onClick={() => void runAction(selected, "APPROVE")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Create Account
                      </button>
                      <button
                        type="button"
                        disabled={busyId === selected.id}
                        onClick={() => void runAction(selected, "REJECT")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                  {selected.status === "REJECTED" && (
                    <button
                      type="button"
                      disabled={busyId === selected.id}
                      onClick={() => void runAction(selected, "RESTRICTION_CLEARED")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground cursor-pointer disabled:opacity-50"
                    >
                      <Unlock className="h-3.5 w-3.5" /> Clear Restriction &amp; Reopen
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => void runAction(selected, "RETRY_EMAIL")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-bold text-foreground cursor-pointer disabled:opacity-50"
                  >
                    <Mail className="h-3.5 w-3.5" /> Retry Email
                  </button>
                </div>

                {selected.history.length > 0 && (
                  <div className="border-t border-border pt-3 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <History className="h-3.5 w-3.5" /> Audit History
                    </div>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                      {selected.history.map((h) => (
                        <div key={h.id} className="text-[11px] rounded-lg bg-muted/40 p-2">
                          <div className="flex justify-between gap-2">
                            <span className="font-bold text-foreground">
                              {h.action.replace(/_/g, " ")}
                            </span>
                            <span className="font-mono text-muted-foreground">
                              {new Date(h.createdAt).toLocaleDateString("en-IN")}
                            </span>
                          </div>
                          {h.note && <p className="text-muted-foreground mt-0.5">{h.note}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
