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
  UserCheck,
} from "lucide-react";

interface StaffOption {
  id: string;
  fullName: string;
  designation: string;
  role: string;
}

interface Ticket {
  id: string;
  ticketNumber: string;
  studentName: string;
  rollNumber: string;
  studentEmail: string;
  category: string;
  urgency: string;
  description: string;
  status: string;
  adminRemarks: string | null;
  assignedStaffId?: string | null;
  assignedStaff?: { fullName: string; designation: string } | null;
  createdAt: string;
}

export default function RegistrarComplaintsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [staffList, setStaffList] = useState<StaffOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [remarkInput, setRemarkInput] = useState("");
  const [selectedStaffId, setSelectedStaffId] = useState<string>("");
  const [updating, setUpdating] = useState(false);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/registrar/complaints");
      const json = await res.json();
      if (res.ok && json.success) {
        setTickets(json.data.tickets);
        setStaffList(json.data.staffList);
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

  const handleUpdate = async (status?: string) => {
    if (!activeTicket) return;
    setUpdating(true);

    try {
      const res = await fetch("/api/staff/registrar/complaints", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: activeTicket.id,
          status: status || activeTicket.status,
          adminRemarks: remarkInput,
          assignedTo: selectedStaffId || null,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        fetchTickets();
        setActiveTicket(null);
      }
    } catch (err) {
      console.error("Failed to update ticket:", err);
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
    const matchesCategory = categoryFilter === "ALL" || t.category === categoryFilter;
    return matchesQuery && matchesStatus && matchesCategory;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Administrative Grievances & Routing Control
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Oversight on academic and administrative tickets with staff reassignment authority
          </p>
        </div>

        <button
          onClick={fetchTickets}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-semibold hover:bg-muted transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ticket, student, roll no..."
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-border bg-background text-xs outline-none focus:border-indigo-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="ADMINISTRATIVE">Administrative</option>
            <option value="ACADEMIC">Academic</option>
            <option value="FACILITY">Facility</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none"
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
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Loading grievances...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
          No tickets found matching criteria.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-3 flex flex-col md:flex-row md:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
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
                    {t.category}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-semibold px-2 py-0.5 rounded bg-muted">
                    {t.urgency} Urgency
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-xs text-foreground whitespace-pre-wrap">{t.description}</p>

                <div className="text-[11px] text-muted-foreground pt-1 flex flex-wrap gap-x-3">
                  <span>
                    Reported by: <strong className="text-foreground">{t.studentName}</strong> ({t.rollNumber})
                  </span>
                  {t.assignedStaff && (
                    <span>
                      • Handled by: <strong className="text-foreground">{t.assignedStaff.fullName}</strong> (
                      {t.assignedStaff.designation})
                    </span>
                  )}
                </div>

                {t.adminRemarks && (
                  <div className="mt-2 p-2.5 rounded-xl border border-border bg-muted/30 text-xs">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-0.5">
                      Administrative Action Remarks
                    </span>
                    <p className="text-foreground">{t.adminRemarks}</p>
                  </div>
                )}
              </div>

              <div className="shrink-0">
                <button
                  onClick={() => {
                    setActiveTicket(t);
                    setRemarkInput(t.adminRemarks || "");
                    setSelectedStaffId(t.assignedStaffId || "");
                  }}
                  className="px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold transition"
                >
                  Manage / Reassign
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Manage / Reassign Modal */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-2xl max-w-lg w-full space-y-5">
            <div>
              <h3 className="text-sm font-bold">Manage Ticket: {activeTicket.ticketNumber}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                From {activeTicket.studentName} ({activeTicket.rollNumber}) • {activeTicket.category}
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-muted-foreground block mb-1">
                  Reassign to Specific Staff / Authority
                </label>
                <select
                  value={selectedStaffId}
                  onChange={(e) => setSelectedStaffId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600"
                >
                  <option value="">-- Unassigned / Registrar Direct --</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.designation} - {s.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">
                  Registrar / Dean Directive Remarks
                </label>
                <textarea
                  rows={3}
                  value={remarkInput}
                  onChange={(e) => setRemarkInput(e.target.value)}
                  placeholder="Record resolution steps or administrative orders..."
                  className="w-full rounded-xl border border-border bg-background p-3 text-xs outline-none focus:border-indigo-600 resize-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                className="px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold"
              >
                Cancel
              </button>

              <div className="flex items-center gap-2">
                <button
                  disabled={updating}
                  onClick={() => handleUpdate("IN_PROGRESS")}
                  className="px-3 py-1.5 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 text-xs font-semibold"
                >
                  Mark In-Progress
                </button>
                <button
                  disabled={updating}
                  onClick={() => handleUpdate("RESOLVED")}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  Resolve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}