"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Loader2,
  RefreshCw,
  Search,
  Filter,
  ArrowLeft,
} from "lucide-react";

interface Ticket {
  id: string;
  ticketNumber: string;
  studentName: string;
  rollNumber: string;
  studentEmail: string;
  category: string;
  subcategory: string | null;
  urgency: string;
  description: string;
  status: string;
  adminRemarks: string | null;
  assignedStaff?: { fullName: string; designation: string; role: string } | null;
  createdAt: string;
}

export default function DeanComplaintsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [directiveInput, setDirectiveInput] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/staff/dean/escalations?status=${statusFilter}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setTickets(json.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch Dean escalations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [statusFilter]);

  const handleUpdateStatus = async (ticketId: string, status: string) => {
    setUpdating(true);
    try {
      const res = await fetch("/api/staff/dean/escalations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId,
          status,
          adminRemarks: directiveInput,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setTickets((prev) =>
          prev.map((t) =>
            t.id === ticketId ? { ...t, status, adminRemarks: directiveInput } : t
          )
        );
        setActiveTicket(null);
        setDirectiveInput("");
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdating(false);
    }
  };

  const filtered = tickets.filter((t) => {
    const q = query.toLowerCase();
    return (
      t.ticketNumber.toLowerCase().includes(q) ||
      t.studentName.toLowerCase().includes(q) ||
      t.rollNumber.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Link
                href="/staff/dean/dashboard"
                className="inline-flex items-center gap-1 min-h-9 text-xs font-semibold text-muted-foreground hover:text-foreground transition"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Return to Dean Dashboard</span>
              </Link>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Academic Escalations & Disciplinary Actions
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Dean review desk for syllabus grievances, examination disputes, and inter-departmental appeals
            </p>
          </div>

          <button
            type="button"
            onClick={fetchTickets}
            disabled={loading}
            className="w-full sm:w-auto min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-muted/60 text-xs font-bold text-foreground hover:bg-muted transition cursor-pointer shadow-xs disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-primary ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ticket #, student, or description..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-card text-base sm:text-xs font-medium text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary shadow-inner"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-initial h-11 px-3.5 rounded-xl border border-border bg-card text-base sm:text-xs font-bold text-foreground outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Ticket List */}
      {loading ? (
        <div className="py-24 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
          Loading escalations...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 border border-dashed border-border rounded-2xl text-center text-xs text-muted-foreground">
          No academic escalations on record.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-xs space-y-3 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:border-primary/40 transition"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-primary">{t.ticketNumber}</span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      t.status === "RESOLVED"
                        ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                        : t.status === "REJECTED"
                        ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                        : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                    }`}
                  >
                    {t.status}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground font-semibold px-2 py-0.5 rounded bg-muted border border-border">
                    {t.category}
                  </span>
                  <span
                    className={`text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded ${
                      t.urgency.toUpperCase() === "HIGH" || t.urgency.toUpperCase() === "CRITICAL"
                        ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                        : "bg-muted text-muted-foreground border border-border"
                    }`}
                  >
                    {t.urgency}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono" suppressHydrationWarning>
                    {new Date(t.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-xs text-foreground whitespace-pre-wrap leading-relaxed">{t.description}</p>

                <div className="text-[11px] text-muted-foreground pt-1 flex flex-wrap gap-x-3 font-mono">
                  <span>
                    Reported by: <strong className="text-foreground">{t.studentName}</strong> ({t.rollNumber})
                  </span>
                  {t.assignedStaff && (
                    <span>
                      • Assigned: {t.assignedStaff.fullName} ({t.assignedStaff.designation})
                    </span>
                  )}
                </div>

                {t.adminRemarks && (
                  <div className="mt-2 p-3 rounded-xl border border-border bg-muted/40 text-xs">
                    <span className="text-[10px] font-mono font-bold text-primary uppercase tracking-wider block mb-0.5">
                      Dean Directive / Authority Action
                    </span>
                    <p className="text-foreground leading-relaxed">{t.adminRemarks}</p>
                  </div>
                )}
              </div>

              <div className="shrink-0 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTicket(t);
                    setDirectiveInput(t.adminRemarks || "");
                  }}
                  className="w-full md:w-auto min-h-11 sm:min-h-9 px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-bold text-foreground transition cursor-pointer shadow-2xs"
                >
                  Issue Directive
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Action Directive Modal */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xl max-w-lg w-full max-h-[90dvh] overflow-y-auto overscroll-contain space-y-4">
            <div>
              <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider">
                Executive Dean Order
              </span>
              <h3 className="text-sm font-bold text-foreground mt-0.5">
                Decree: {activeTicket.ticketNumber}
              </h3>
              <p className="text-xs text-muted-foreground">
                From {activeTicket.studentName} ({activeTicket.rollNumber}) • {activeTicket.category}
              </p>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="font-semibold text-muted-foreground block">
                Official Dean Directive & Departmental Orders
              </label>
              <textarea
                rows={4}
                value={directiveInput}
                onChange={(e) => setDirectiveInput(e.target.value)}
                placeholder="Enter committee findings, re-evaluation directives, disciplinary notices, or closure rationale..."
                className="w-full rounded-xl border border-border bg-background p-3 text-base sm:text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                className="w-full sm:w-auto min-h-11 sm:min-h-9 px-3.5 py-2 rounded-xl border border-border bg-muted hover:bg-muted/80 text-xs font-semibold text-foreground cursor-pointer"
              >
                Cancel
              </button>

              <div className="grid grid-cols-1 min-[400px]:grid-cols-3 sm:flex sm:flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus(activeTicket.id, "IN_PROGRESS")}
                  className="min-h-11 sm:min-h-9 px-3.5 py-2 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Mark Under Review
                </button>
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus(activeTicket.id, "REJECTED")}
                  className="min-h-11 sm:min-h-9 px-3.5 py-2 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus(activeTicket.id, "RESOLVED")}
                  className="min-h-11 sm:min-h-9 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  Resolve Directive
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}