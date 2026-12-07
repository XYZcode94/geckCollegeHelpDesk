"use client";

import React, { useEffect, useState } from "react";
import {
  LifeBuoy,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
  Filter,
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
  createdAt: string;
}

export default function AccountsComplaintsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [remarkInput, setRemarkInput] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/accounts/complaints");
      const json = await res.json();
      if (res.ok && json.success) {
        setTickets(json.data);
      }
    } catch (err) {
      console.error("Failed to load tickets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleUpdateStatus = async (ticketId: string, status: string) => {
    setUpdating(true);
    try {
      const res = await fetch("/api/staff/accounts/complaints", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId, status, adminRemarks: remarkInput }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setTickets((prev) =>
          prev.map((t) => (t.id === ticketId ? { ...t, status, adminRemarks: remarkInput } : t))
        );
        setActiveTicket(null);
        setRemarkInput("");
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdating(false);
    }
  };

  const filtered = tickets.filter((t) => {
    const matchesQuery =
      t.ticketNumber.toLowerCase().includes(query.toLowerCase()) ||
      t.studentName.toLowerCase().includes(query.toLowerCase()) ||
      t.rollNumber.toLowerCase().includes(query.toLowerCase()) ||
      t.description.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5 sm:pb-6">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-foreground">Fee & Scholarship Grievances</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Resolve student payment discrepancies, transaction verification, and scholarship queries
          </p>
        </div>

        <button
          onClick={fetchTickets}
          className="w-full sm:w-auto min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-card text-xs font-semibold hover:bg-muted transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ticket, student, roll no..."
            className="w-full min-h-11 sm:min-h-9 pl-10 pr-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-initial min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-24 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Loading tickets...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
          No fee grievances currently on record.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-sm space-y-3 flex flex-col md:flex-row md:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-foreground">{t.ticketNumber}</span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      t.status === "RESOLVED"
                        ? "bg-emerald-500/10 text-emerald-600"
                        : t.status === "REJECTED"
                        ? "bg-rose-500/10 text-rose-600"
                        : "bg-amber-500/10 text-amber-600"
                    }`}
                  >
                    {t.status}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-semibold px-2 py-0.5 rounded bg-muted">
                    {t.urgency} Urgency
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-xs text-foreground whitespace-pre-wrap">{t.description}</p>

                <div className="text-[11px] text-muted-foreground pt-1">
                  Submitted by: <strong className="text-foreground">{t.studentName}</strong> ({t.rollNumber})
                </div>

                {t.adminRemarks && (
                  <div className="mt-2 p-2.5 rounded-xl border border-border bg-muted/30 text-xs">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-0.5">
                      Accounts Office Remark
                    </span>
                    <p className="text-foreground">{t.adminRemarks}</p>
                  </div>
                )}
              </div>

              <div className="shrink-0 w-full md:w-auto">
                <button
                  onClick={() => {
                    setActiveTicket(t);
                    setRemarkInput(t.adminRemarks || "");
                  }}
                  className="w-full md:w-auto min-h-11 sm:min-h-9 px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold transition cursor-pointer"
                >
                  Manage Status
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Action Modal */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto overscroll-contain space-y-5">
            <div>
              <h3 className="text-sm font-bold">Manage Ticket: {activeTicket.ticketNumber}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                From {activeTicket.studentName} ({activeTicket.rollNumber})
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-semibold text-muted-foreground block">Accounts Resolution Notes</label>
              <textarea
                rows={3}
                value={remarkInput}
                onChange={(e) => setRemarkInput(e.target.value)}
                placeholder="Enter bank transaction verification, challan clearance, or refund details..."
                className="w-full rounded-xl border border-border bg-background p-3 text-base sm:text-xs outline-none focus:border-indigo-600 resize-none"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                className="w-full sm:w-auto min-h-11 sm:min-h-9 px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>

              <div className="grid grid-cols-1 min-[380px]:grid-cols-3 sm:flex sm:flex-wrap items-center gap-2">
                <button
                  disabled={updating}
                  onClick={() => handleUpdateStatus(activeTicket.id, "IN_PROGRESS")}
                  className="min-h-11 sm:min-h-9 px-3 py-2 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 text-xs font-semibold cursor-pointer"
                >
                  Mark In-Progress
                </button>
                <button
                  disabled={updating}
                  onClick={() => handleUpdateStatus(activeTicket.id, "REJECTED")}
                  className="min-h-11 sm:min-h-9 px-3 py-2 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 text-xs font-semibold cursor-pointer"
                >
                  Reject
                </button>
                <button
                  disabled={updating}
                  onClick={() => handleUpdateStatus(activeTicket.id, "RESOLVED")}
                  className="min-h-11 sm:min-h-9 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Mark Resolved
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}