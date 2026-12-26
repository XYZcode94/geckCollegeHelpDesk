"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  LifeBuoy,
  Loader2,
  RefreshCw,
  Search,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";

interface StaffOption {
  id: string;
  fullName: string;
  designation: string;
  department: string;
  role: string;
}

interface TicketRecord {
  id: string;
  ticketNumber: string;
  studentName: string;
  rollNumber: string;
  studentEmail: string;
  category: string;
  subcategory?: string | null;
  urgency: string;
  description: string;
  context?: string | null;
  status: string;
  adminRemarks?: string | null;
  assignedTo?: string | null;
  assignedStaff?: StaffOption | null;
  createdAt: string;
}

const STATUS_BADGE: Record<string, string> = {
  PENDING: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  IN_PROGRESS: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  RESOLVED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  REJECTED: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  ESCALATED: "border-purple-500/30 bg-purple-500/10 text-purple-700 dark:text-purple-300",
};

export function ComplaintsConsole() {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [staffList, setStaffList] = useState<StaffOption[]>([]);
  const [canSeeAll, setCanSeeAll] = useState(true);
  const [summary, setSummary] = useState({ pending: 0, inProgress: 0, resolved: 0, total: 0 });
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [selected, setSelected] = useState<TicketRecord | null>(null);
  const [editStatus, setEditStatus] = useState("PENDING");
  const [editRemarks, setEditRemarks] = useState("");
  const [editAssignee, setEditAssignee] = useState("");
  const [saving, setSaving] = useState(false);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ status: statusFilter });
      if (search.trim()) params.set("search", search.trim());
      const res = await fetch(`/api/staff/webmaster/complaints?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.status === 401 || res.status === 403) {
        router.replace("/staff/login?from=/staff/webmaster/complaints");
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to load complaints.");
      setTickets(data.tickets || []);
      setStaffList(data.staff || []);
      setCanSeeAll(Boolean(data.canSeeAll));
      if (data.summary) setSummary(data.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load complaints.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, router]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadComplaints(), 150);
    return () => window.clearTimeout(t);
  }, [loadComplaints]);

  const openTicket = (ticket: TicketRecord) => {
    setSelected(ticket);
    setEditStatus(ticket.status);
    setEditRemarks(ticket.adminRemarks || "");
    setEditAssignee(ticket.assignedTo || "");
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/staff/webmaster/complaints", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: selected.id,
          status: editStatus,
          adminRemarks: editRemarks,
          ...(canSeeAll ? { assignedTo: editAssignee || null } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Update failed.");
      setToast({ type: "success", text: data.message || "Ticket updated." });
      window.setTimeout(() => setToast(null), 3500);
      setSelected(null);
      await loadComplaints();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update complaint.",
      });
      window.setTimeout(() => setToast(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {toast && (
        <div
          className={`fixed top-5 right-5 z-[100] flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold shadow-lg ${
            toast.type === "success"
              ? "border-emerald-500/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-200"
              : "border-rose-500/30 bg-rose-50 text-rose-800 dark:bg-rose-950/90 dark:text-rose-200"
          }`}
        >
          {toast.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div className="space-y-1">
          <Link
            href={canSeeAll ? "/staff/webmaster/dashboard" : "/staff/dashboard"}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </Link>
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-primary">
            <LifeBuoy className="h-4 w-4" />
            <span>Grievance &amp; Complaint Desk</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Received Complaints
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Review incoming student grievances, update resolution status, add remarks, and assign authorized staff.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadComplaints()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold cursor-pointer shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-primary" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: "Pending", value: summary.pending, key: "PENDING", color: "text-amber-600 dark:text-amber-400" },
          { label: "In Progress", value: summary.inProgress, key: "IN_PROGRESS", color: "text-sky-600 dark:text-sky-400" },
          { label: "Resolved", value: summary.resolved, key: "RESOLVED", color: "text-emerald-600 dark:text-emerald-400" },
          { label: "Total", value: summary.total, key: "ALL", color: "text-foreground" },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setStatusFilter(item.key)}
            className={`text-left rounded-2xl border p-4 bg-card transition cursor-pointer ${
              statusFilter === item.key ? "border-primary ring-1 ring-primary/30" : "border-border hover:border-primary/40"
            }`}
          >
            <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
              {item.label}
            </p>
            <p className={`text-2xl sm:text-3xl font-black mt-1 ${item.color}`}>{item.value}</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ticket ID (e.g. TKT-...), student name, or roll number..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card text-sm text-foreground"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-foreground"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="ESCALATED">Escalated</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-border bg-card p-10 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Loading complaints...</span>
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-2">
          <UserCheck className="h-8 w-8 text-muted-foreground mx-auto" />
          <p className="text-sm font-bold text-foreground">No complaints found</p>
          <p className="text-xs text-muted-foreground">Incoming grievances will appear here in real time.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {tickets.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-border bg-card p-4 sm:p-5 flex flex-col justify-between gap-3 hover:border-primary/40 transition"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-primary">#{t.ticketNumber}</p>
                    <h3 className="text-sm font-bold text-foreground">
                      {t.category} {t.subcategory ? `· ${t.subcategory}` : ""}
                    </h3>
                  </div>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[t.status] || STATUS_BADGE.PENDING}`}>
                    {t.status.replace("_", " ")}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-3">{t.description}</p>
                <div className="text-[11px] text-muted-foreground pt-1 border-t border-border/60">
                  <strong className="text-foreground">{t.studentName}</strong> ({t.rollNumber})
                  {t.assignedStaff ? ` · Assigned: ${t.assignedStaff.fullName}` : ""}
                </div>
              </div>
              <button
                type="button"
                onClick={() => openTicket(t)}
                className="w-full py-2 rounded-xl bg-primary/10 hover:bg-primary hover:text-primary-foreground text-primary text-xs font-bold transition cursor-pointer"
              >
                Manage / Assign Staff
              </button>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div>
                <p className="font-mono text-xs font-bold text-primary">#{selected.ticketNumber}</p>
                <h2 className="text-base font-black text-foreground">{selected.studentName} ({selected.rollNumber})</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-2 rounded-lg hover:bg-muted cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="rounded-xl border border-border bg-muted/20 p-3 text-xs text-foreground leading-relaxed">
                {selected.description}
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Status</span>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                >
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="ESCALATED">Escalated</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </label>

              {canSeeAll && (
                <label className="block space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Assigned Authorized Staff
                  </span>
                  <select
                    value={editAssignee}
                    onChange={(e) => setEditAssignee(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                  >
                    <option value="">Unassigned</option>
                    {staffList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.fullName} ({s.role} · {s.department})
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="block space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Official Remarks
                </span>
                <textarea
                  rows={3}
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  placeholder="Write update or resolution remarks for the student..."
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSave()}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Update</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
