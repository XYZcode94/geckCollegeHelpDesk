"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  UserCog,
  Users,
  X,
  XCircle,
} from "lucide-react";

type AccountType = "STUDENT" | "STAFF";
type VerificationStatus = "PENDING" | "NEEDS_CORRECTION" | "APPROVED";

interface OfficialField {
  key: string;
  label: string;
}

interface VerifierOption {
  id: string;
  fullName: string;
  employeeId: string;
  department: string;
  designation: string;
  role: string;
}

interface VerificationRecord {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  department: string;
  status?: string;
  regNo?: string;
  rollNo?: string;
  gender?: string | null;
  branch?: string | null;
  admissionType?: string;
  admissionYear?: number;
  currentSemester?: number;
  academicYear?: string;
  residenceType?: string;
  hostelName?: string | null;
  roomNumber?: string | null;
  employeeId?: string;
  designation?: string;
  role?: string;
  employmentType?: string;
  verificationStatus: VerificationStatus;
  verificationNote?: string | null;
  verificationFlaggedFields?: string[];
  assignedVerifierId?: string | null;
  assignedVerifier?: VerifierOption | null;
  verifiedByName?: string | null;
  verifiedAt?: string | null;
  verificationSubmittedAt?: string | null;
}

interface SummaryCounts {
  pending: number;
  needsCorrection: number;
  approved: number;
  total: number;
}

const STATUS_BADGE: Record<
  VerificationStatus,
  { label: string; className: string; icon: React.ComponentType<{ className?: string }> }
> = {
  PENDING: {
    label: "Pending Review",
    className:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    icon: Clock,
  },
  NEEDS_CORRECTION: {
    label: "Needs Correction",
    className:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    icon: AlertTriangle,
  },
  APPROVED: {
    label: "Approved",
    className:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    icon: CheckCircle2,
  },
};

export function AccountVerificationConsole() {
  const router = useRouter();
  const [accountType, setAccountType] = useState<AccountType>("STUDENT");
  const [statusFilter, setStatusFilter] = useState<string>("PENDING");
  const [departmentFilter, setDepartmentFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [records, setRecords] = useState<VerificationRecord[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [verifiers, setVerifiers] = useState<VerifierOption[]>([]);
  const [officialFields, setOfficialFields] = useState<OfficialField[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean>(true);
  const [summary, setSummary] = useState<{ student: SummaryCounts; staff: SummaryCounts }>({
    student: { pending: 0, needsCorrection: 0, approved: 0, total: 0 },
    staff: { pending: 0, needsCorrection: 0, approved: 0, total: 0 },
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Review Modal State
  const [selected, setSelected] = useState<VerificationRecord | null>(null);
  const [flagMode, setFlagMode] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [flaggedFields, setFlaggedFields] = useState<string[]>([]);
  const [assignVerifierId, setAssignVerifierId] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  };

  const fetchRecords = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          type: accountType,
          status: statusFilter,
        });
        if (departmentFilter && departmentFilter !== "ALL") {
          params.set("department", departmentFilter);
        }
        if (searchQuery.trim()) {
          params.set("search", searchQuery.trim());
        }
        const res = await fetch(`/api/staff/webmaster/verification?${params.toString()}`, {
          cache: "no-store",
        });
        if (res.status === 401 || res.status === 403) {
          router.replace("/staff/login?from=/staff/webmaster/verifications");
          return;
        }
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to load verification queue.");
        }
        setRecords(data.records || []);
        setDepartments(data.departments || []);
        setVerifiers(data.verifiers || []);
        setOfficialFields(data.officialFields || []);
        setIsAdmin(Boolean(data.actor?.isAdmin));
        if (data.summary) setSummary(data.summary);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load verification queue.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [accountType, statusFilter, departmentFilter, searchQuery, router]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchRecords(false);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [fetchRecords]);

  const openReview = (rec: VerificationRecord) => {
    setSelected(rec);
    setFlagMode(false);
    setNoteInput(rec.verificationNote || "");
    setFlaggedFields(rec.verificationFlaggedFields || []);
    setAssignVerifierId(rec.assignedVerifierId || "");
  };

  const toggleFlaggedField = (fieldKey: string) => {
    setFlaggedFields((prev) =>
      prev.includes(fieldKey) ? prev.filter((k) => k !== fieldKey) : [...prev, fieldKey]
    );
  };

  const runAction = async (
    action: "APPROVE" | "FLAG" | "REOPEN" | "ASSIGN_VERIFIER"
  ) => {
    if (!selected) return;
    if (action === "FLAG" && noteInput.trim().length < 5) {
      showToast("error", "Please write a clear note (min 5 characters) explaining what is wrong.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/staff/webmaster/verification", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: accountType,
          id: selected.id,
          action,
          note: noteInput.trim(),
          flaggedFields,
          verifierId: assignVerifierId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Update failed.");
      }
      showToast("success", data.message || "Verification updated.");
      if (action !== "ASSIGN_VERIFIER") {
        setSelected(null);
      }
      await fetchRecords(true);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update account.");
    } finally {
      setSubmitting(false);
    }
  };

  const activeSummary = accountType === "STUDENT" ? summary.student : summary.staff;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-[100] flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold shadow-lg ${
            toast.type === "success"
              ? "border-emerald-500/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-200"
              : "border-rose-500/30 bg-rose-50 text-rose-800 dark:bg-rose-950/90 dark:text-rose-200"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div className="space-y-1">
          <Link
            href={isAdmin ? "/staff/webmaster/dashboard" : "/staff/dashboard"}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isAdmin ? "Webmaster Dashboard" : "Staff Dashboard"}</span>
          </Link>
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-primary">
            <ShieldCheck className="h-4 w-4" />
            <span>Identity &amp; Record Verification</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Account Verification Console
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Approve genuine students and staff, flag incorrect details with a note for editing, or assign a staff verifier.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchRecords(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold transition text-foreground shadow-xs cursor-pointer disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-primary" : ""}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Type Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setAccountType("STUDENT");
            setSelected(null);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
            accountType === "STUDENT"
              ? "bg-primary text-primary-foreground border-primary shadow-xs"
              : "bg-card text-foreground border-border hover:bg-muted"
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Students</span>
          <span className="rounded-full bg-black/15 dark:bg-white/15 px-2 py-0.5 text-[10px]">
            {summary.student.pending + summary.student.needsCorrection}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setAccountType("STAFF");
            setSelected(null);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
            accountType === "STAFF"
              ? "bg-primary text-primary-foreground border-primary shadow-xs"
              : "bg-card text-foreground border-border hover:bg-muted"
          }`}
        >
          <UserCog className="h-4 w-4" />
          <span>Staff</span>
          <span className="rounded-full bg-black/15 dark:bg-white/15 px-2 py-0.5 text-[10px]">
            {summary.staff.pending + summary.staff.needsCorrection}
          </span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: "Pending Review", value: activeSummary.pending, filter: "PENDING", tone: "text-amber-600 dark:text-amber-400" },
          { label: "Needs Correction", value: activeSummary.needsCorrection, filter: "NEEDS_CORRECTION", tone: "text-rose-600 dark:text-rose-400" },
          { label: "Approved", value: activeSummary.approved, filter: "APPROVED", tone: "text-emerald-600 dark:text-emerald-400" },
          { label: "Total Accounts", value: activeSummary.total, filter: "ALL", tone: "text-foreground" },
        ].map((item) => (
          <button
            key={item.filter}
            type="button"
            onClick={() => setStatusFilter(item.filter)}
            className={`text-left rounded-2xl border p-4 transition cursor-pointer bg-card shadow-xs ${
              statusFilter === item.filter
                ? "border-primary ring-1 ring-primary/30"
                : "border-border hover:border-primary/40"
            }`}
          >
            <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
              {item.label}
            </p>
            <p className={`text-2xl sm:text-3xl font-black mt-1 ${item.tone}`}>
              {item.value}
            </p>
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              accountType === "STUDENT"
                ? "Search by name, Reg No., Roll No., or email..."
                : "Search by name, Employee ID, designation, or email..."
            }
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="ALL">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="PENDING">Pending Review</option>
          <option value="NEEDS_CORRECTION">Needs Correction</option>
          <option value="APPROVED">Approved</option>
          <option value="ALL">All Statuses</option>
        </select>
      </div>

      {/* Records List */}
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-border bg-card p-10 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Loading verification queue...</span>
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-2">
          <UserCheck className="h-8 w-8 text-muted-foreground mx-auto" />
          <p className="text-sm font-bold text-foreground">No accounts match this filter</p>
          <p className="text-xs text-muted-foreground">
            Try switching the status filter or clearing the search query.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {records.map((rec) => {
            const badge = STATUS_BADGE[rec.verificationStatus] || STATUS_BADGE.PENDING;
            const BadgeIcon = badge.icon;
            return (
              <div
                key={rec.id}
                className="rounded-2xl border border-border bg-card p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-primary/40 transition shadow-xs"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-foreground truncate">
                        {rec.fullName}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate">{rec.email}</p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold shrink-0 ${badge.className}`}
                    >
                      <BadgeIcon className="h-3 w-3" />
                      {badge.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs pt-1 border-t border-border/60">
                    <div>
                      <span className="text-muted-foreground">
                        {accountType === "STUDENT" ? "Reg No." : "Employee ID"}
                      </span>
                      <p className="font-mono font-semibold text-foreground truncate">
                        {accountType === "STUDENT" ? rec.regNo : rec.employeeId}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">
                        {accountType === "STUDENT" ? "Roll No." : "Designation"}
                      </span>
                      <p className="font-semibold text-foreground truncate">
                        {accountType === "STUDENT" ? rec.rollNo : rec.designation}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-muted-foreground">Department</span>
                      <p className="font-semibold text-foreground truncate">{rec.department}</p>
                    </div>
                  </div>

                  {rec.verificationNote && (
                    <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-[11px] text-rose-700 dark:text-rose-300">
                      <strong>Note:</strong> {rec.verificationNote}
                    </div>
                  )}

                  {rec.assignedVerifier && (
                    <p className="text-[11px] text-muted-foreground">
                      Assigned verifier:{" "}
                      <span className="font-semibold text-foreground">
                        {rec.assignedVerifier.fullName}
                      </span>
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openReview(rec)}
                  className="w-full py-2.5 rounded-xl bg-primary/10 hover:bg-primary hover:text-primary-foreground text-primary text-xs font-bold transition cursor-pointer"
                >
                  Review &amp; Manage Verification
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Drawer / Modal */}
      {selected && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 border-b border-border bg-card">
              <div className="min-w-0">
                <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary">
                  {accountType === "STUDENT" ? "Student Verification" : "Staff Verification"}
                </p>
                <h2 className="text-lg font-black text-foreground truncate">
                  {selected.fullName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Official Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {accountType === "STUDENT" ? (
                  <>
                    <DetailRow label="Full Name" value={selected.fullName} />
                    <DetailRow label="Registration No." value={selected.regNo} mono />
                    <DetailRow label="Roll No." value={selected.rollNo} mono />
                    <DetailRow label="Email" value={selected.email} />
                    <DetailRow label="Phone" value={selected.phone || "—"} />
                    <DetailRow label="Gender" value={selected.gender || "—"} />
                    <DetailRow label="Department" value={selected.department} />
                    <DetailRow
                      label="Batch & Semester"
                      value={`${selected.admissionYear || "—"} · Sem ${selected.currentSemester || "—"} (${selected.admissionType || "REGULAR"})`}
                    />
                    <DetailRow
                      label="Residence"
                      value={
                        selected.residenceType === "HOSTELLER"
                          ? `Hosteller · ${selected.hostelName || "—"} ${selected.roomNumber ? `(Room ${selected.roomNumber})` : ""}`
                          : "Day Scholar"
                      }
                    />
                  </>
                ) : (
                  <>
                    <DetailRow label="Full Name" value={selected.fullName} />
                    <DetailRow label="Employee ID" value={selected.employeeId} mono />
                    <DetailRow label="Email" value={selected.email} />
                    <DetailRow label="Phone" value={selected.phone || "—"} />
                    <DetailRow label="Department" value={selected.department} />
                    <DetailRow label="Designation" value={selected.designation} />
                    <DetailRow label="Role" value={selected.role} />
                    <DetailRow label="Employment Type" value={selected.employmentType} />
                  </>
                )}
              </div>

              {/* Assign Verifier Staff (Webmaster/Admin only) */}
              {isAdmin && (
                <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Assigned Verifier Staff (Optional)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={assignVerifierId}
                      onChange={(e) => setAssignVerifierId(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-border bg-card text-xs text-foreground"
                    >
                      <option value="">Unassigned — Webmaster handles directly</option>
                      {verifiers.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.fullName} ({v.role} · {v.department})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void runAction("ASSIGN_VERIFIER")}
                      className="px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-xs font-bold text-foreground cursor-pointer disabled:opacity-50"
                    >
                      Save Assignee
                    </button>
                  </div>
                </div>
              )}

              {/* Flag for Correction Panel */}
              {flagMode && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 space-y-3">
                  <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                    Select fields with mistakes (optional) &amp; write a clear note:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {officialFields.map((field) => {
                      const active = flaggedFields.includes(field.key);
                      return (
                        <button
                          key={field.key}
                          type="button"
                          onClick={() => toggleFlaggedField(field.key)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                            active
                              ? "bg-rose-600 text-white border-rose-600"
                              : "bg-card text-foreground border-border hover:border-rose-400"
                          }`}
                        >
                          {field.label}
                        </button>
                      );
                    })}
                  </div>
                  <textarea
                    rows={3}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Example: Registration number has a typo, and please select the correct hostel block."
                    className="w-full rounded-xl border border-rose-500/30 bg-card px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                  />
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-border">
                {selected.verificationStatus === "APPROVED" && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void runAction("REOPEN")}
                    className="px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-xs font-bold text-foreground cursor-pointer disabled:opacity-50"
                  >
                    Re-open to Pending
                  </button>
                )}

                {!flagMode ? (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setFlagMode(true)}
                    className="px-4 py-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-600 hover:text-white text-rose-700 dark:text-rose-300 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                  >
                    Flag for Correction
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void runAction("FLAG")}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Send Correction Note</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void runAction("APPROVE")}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Approve Account</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value?: string | number | null;
  mono?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-muted/20 px-3 py-2">
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className={`text-xs font-semibold text-foreground mt-0.5 break-words ${mono ? "font-mono" : ""}`}>
        {value || "—"}
      </p>
    </div>
  );
}
