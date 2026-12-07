"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  LifeBuoy,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
  Filter,
  ArrowLeft,
  Edit3,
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
  context: string | null;
  status: string;
  adminRemarks: string | null;
  createdAt: string;
}

export default function HostelComplaintsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [remarkInput, setRemarkInput] = useState("");
  const [updating, setUpdating] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/hostel/complaints");
      const json = await res.json();
      if (res.ok && json.success) {
        setTickets(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load hostel tickets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleUpdateStatus = async (ticketId: string, status: string, remarks?: string) => {
    setUpdating(true);
    setUpdatingId(ticketId);
    try {
      const res = await fetch("/api/staff/hostel/complaints", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId,
          status,
          adminRemarks: remarks !== undefined ? remarks : undefined,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setTickets((prev) =>
          prev.map((t) =>
            t.id === ticketId
              ? { ...t, status, adminRemarks: remarks !== undefined ? remarks : t.adminRemarks }
              : t
          )
        );
        setActiveTicket(null);
        setRemarkInput("");
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdating(false);
      setUpdatingId(null);
    }
  };

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const q = query.toLowerCase();
      const matchesQuery =
        t.ticketNumber.toLowerCase().includes(q) ||
        t.studentName.toLowerCase().includes(q) ||
        t.rollNumber.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === "ALL" || t.category === categoryFilter;
      const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [tickets, query, categoryFilter, statusFilter]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Link
                href="/staff/hostel/dashboard"
                className="inline-flex items-center gap-1 min-h-10 sm:min-h-0 text-xs font-semibold text-muted-foreground hover:text-foreground transition"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Return to Hostel Overview</span>
              </Link>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Hostel & Mess Grievance Resolution
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Resolve residential issues regarding rooms, electricals, sanitation, water supply, and catering standards
            </p>
          </div>

          <button
            type="button"
            onClick={fetchTickets}
            disabled={loading}
            className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-muted/60 text-xs font-bold text-foreground hover:bg-muted transition cursor-pointer shadow-xs disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-primary ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ticket #, inmate, roll no..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-card text-base sm:text-xs font-medium text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary shadow-inner"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4 text-muted-foreground hidden sm:block shrink-0" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="flex-1 sm:flex-initial h-11 px-3.5 rounded-xl border border-border bg-card text-base sm:text-xs font-bold text-foreground outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="ALL">All Categories</option>
            <option value="HOSTEL">Hostel Maintenance</option>
            <option value="MESS">Mess / Food Service</option>
          </select>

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

      {/* Mobile Grievance Cards */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="rounded-2xl border border-border bg-card py-20 text-center text-xs text-muted-foreground shadow-xs">
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
            Loading hostel grievances...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card py-16 px-4 text-center text-muted-foreground text-xs font-medium shadow-xs">
            No hostel grievances matching filter criteria.
          </div>
        ) : (
          filtered.map((t) => (
            <div key={t.id} className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-primary block">{t.ticketNumber}</span>
                  <span className="font-mono text-[10px] text-muted-foreground" suppressHydrationWarning>
                    {new Date(t.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <span
                  className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-extrabold uppercase ${
                    t.urgency.toUpperCase() === "HIGH" || t.urgency.toUpperCase() === "CRITICAL"
                      ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                      : "bg-muted text-muted-foreground border border-border"
                  }`}
                >
                  {t.urgency}
                </span>
              </div>
              <div>
                <div className="font-bold text-foreground">{t.studentName}</div>
                <div className="font-mono text-[11px] text-muted-foreground">{t.rollNumber}</div>
                <div className="font-semibold text-foreground mt-1">{t.category}</div>
                <div className="text-[10px] text-muted-foreground font-mono">
                  {t.context || t.subcategory || "Campus Hostel"}
                </div>
              </div>
              <p className="text-foreground leading-relaxed">{t.description}</p>
              {t.adminRemarks && (
                <p className="text-[11px] text-primary font-mono italic">Warden Note: {t.adminRemarks}</p>
              )}
              <div className="flex flex-col min-[380px]:flex-row items-stretch min-[380px]:items-center gap-2 pt-2 border-t border-border">
                <select
                  value={t.status}
                  disabled={updatingId === t.id}
                  onChange={(e) => handleUpdateStatus(t.id, e.target.value)}
                  className="flex-1 h-11 px-3 rounded-xl border border-border bg-background text-base sm:text-[11px] font-bold text-foreground outline-none focus:ring-1 focus:ring-primary cursor-pointer disabled:opacity-50"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="IN_PROGRESS">IN PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTicket(t);
                    setRemarkInput(t.adminRemarks || "");
                  }}
                  className="h-11 px-3.5 rounded-xl border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0"
                  title="Add warden action notes"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Notes</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Grievances Table */}
      <div className="hidden md:block rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs border-collapse">
            <thead className="bg-muted/50 border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="py-4 px-5">Ticket / Date</th>
                <th className="py-4 px-5">Inmate / Roll</th>
                <th className="py-4 px-5">Category & Location</th>
                <th className="py-4 px-5">Issue Description</th>
                <th className="py-4 px-5">Urgency</th>
                <th className="py-4 px-5">Triage Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center text-xs text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
                    Loading hostel grievances...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted-foreground text-xs font-medium">
                    No hostel grievances matching filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-muted/30 transition">
                    <td className="py-4 px-5">
                      <span className="font-mono text-xs font-bold text-primary block">
                        {t.ticketNumber}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground" suppressHydrationWarning>
                        {new Date(t.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-bold text-foreground">{t.studentName}</div>
                      <div className="font-mono text-[11px] text-muted-foreground">{t.rollNumber}</div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-semibold text-foreground">{t.category}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">
                        {t.context || t.subcategory || "Campus Hostel"}
                      </div>
                    </td>
                    <td className="py-4 px-5 max-w-sm">
                      <p className="text-foreground leading-relaxed line-clamp-2">{t.description}</p>
                      {t.adminRemarks && (
                        <p className="text-[10px] text-primary font-mono italic mt-1">
                          Warden Note: {t.adminRemarks}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-extrabold uppercase ${
                          t.urgency.toUpperCase() === "HIGH" || t.urgency.toUpperCase() === "CRITICAL"
                            ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                            : "bg-muted text-muted-foreground border border-border"
                        }`}
                      >
                        {t.urgency}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        <select
                          value={t.status}
                          disabled={updatingId === t.id}
                          onChange={(e) => handleUpdateStatus(t.id, e.target.value)}
                          className="h-8 px-2.5 rounded-lg border border-border bg-background text-[11px] font-bold text-foreground outline-none focus:ring-1 focus:ring-primary cursor-pointer disabled:opacity-50"
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="IN_PROGRESS">IN PROGRESS</option>
                          <option value="RESOLVED">RESOLVED</option>
                          <option value="REJECTED">REJECTED</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveTicket(t);
                            setRemarkInput(t.adminRemarks || "");
                          }}
                          className="h-8 px-2.5 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer"
                          title="Add warden action notes"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Notes</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Remark Modal */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xl max-w-lg w-full max-h-[90dvh] overflow-y-auto overscroll-contain space-y-4">
            <div>
              <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider">
                Residential Redressal
              </span>
              <h3 className="text-sm font-bold text-foreground mt-0.5">
                Issue: {activeTicket.ticketNumber}
              </h3>
              <p className="text-xs text-muted-foreground break-words">
                Submitted by {activeTicket.studentName} ({activeTicket.rollNumber}) • {activeTicket.category}
              </p>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="font-semibold text-muted-foreground block">
                Official Warden / Mess Notes
              </label>
              <textarea
                rows={3}
                value={remarkInput}
                onChange={(e) => setRemarkInput(e.target.value)}
                placeholder="Detail plumber dispatch, room inspection, vendor instructions, or catering notice..."
                className="w-full rounded-xl border border-border bg-background p-3 text-base sm:text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                className="w-full sm:w-auto min-h-11 sm:min-h-0 px-3.5 py-2 rounded-xl border border-border bg-muted hover:bg-muted/80 text-xs font-semibold text-foreground cursor-pointer"
              >
                Cancel
              </button>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus(activeTicket.id, "IN_PROGRESS", remarkInput)}
                  className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 px-3 py-2 sm:py-1.5 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Mark In-Progress
                </button>
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus(activeTicket.id, "REJECTED", remarkInput)}
                  className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 px-3 py-2 sm:py-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Reject
                </button>
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus(activeTicket.id, "RESOLVED", remarkInput)}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-xl bg-primary text-primary-foreground hover:opacity-90 text-xs font-bold cursor-pointer disabled:opacity-50 shadow-xs"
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