"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Loader2,
  RefreshCw,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Building,
  UserCheck,
  FileText,
  Calendar,
} from "lucide-react";

interface HistoryEntry {
  id: string;
  actorName: string;
  actorRole: string;
  fromStatus: string;
  toStatus: string;
  remarks: string | null;
  createdAt: string;
}

interface GrievanceTicket {
  id: string;
  ticketNumber: string;
  category: string;
  subcategory: string | null;
  urgency: string;
  description: string;
  context: string | null;
  status: "PENDING" | "IN_PROGRESS" | "RESOLVED" | "REJECTED";
  adminRemarks: string | null;
  createdAt: string;
  updatedAt: string;
  assignedStaff?: {
    fullName: string;
    designation: string;
    email: string;
    role: string;
  } | null;
  history: HistoryEntry[];
}

export default function StudentGrievancesPage() {
  const [tickets, setTickets] = useState<GrievanceTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/student/grievances/list?status=${statusFilter}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setTickets(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load grievances:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [statusFilter]);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const q = query.toLowerCase();
      return (
        t.ticketNumber.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.subcategory && t.subcategory.toLowerCase().includes(q))
      );
    });
  }, [tickets, query]);

  const counts = useMemo(() => {
    return {
      all: tickets.length,
      pending: tickets.filter((t) => t.status === "PENDING").length,
      inProgress: tickets.filter((t) => t.status === "IN_PROGRESS").length,
      resolved: tickets.filter((t) => t.status === "RESOLVED").length,
      rejected: tickets.filter((t) => t.status === "REJECTED").length,
    };
  }, [tickets]);

  return (
    <div className="min-h-screen bg-background text-foreground py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-6 pb-20">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-primary/10 text-primary border border-primary/20">
                STUDENT REDRESSAL LOG
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
              My Grievance Petitions
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Track resolution milestones, official administrative remarks, and investigation logs in real time
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/student/grievances/new"
              className="flex-1 sm:flex-initial min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:opacity-90 transition cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Lodge New Grievance</span>
            </Link>

            <button
              type="button"
              onClick={fetchTickets}
              disabled={loading}
              aria-label="Refresh Records"
              className="h-11 w-11 flex items-center justify-center rounded-xl border border-border bg-muted/60 hover:bg-muted text-foreground transition cursor-pointer disabled:opacity-50 shrink-0"
              title="Refresh Records"
            >
              <RefreshCw className={`h-4 w-4 text-primary ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Filter Strip */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by ticket #, category, keywords..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-card text-base sm:text-xs font-medium text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary shadow-inner"
          />
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto p-1 rounded-2xl bg-card border border-border text-xs">
          {[
            { id: "ALL", label: "All", count: counts.all },
            { id: "PENDING", label: "Pending", count: counts.pending },
            { id: "IN_PROGRESS", label: "In Progress", count: counts.inProgress },
            { id: "RESOLVED", label: "Resolved", count: counts.resolved },
            { id: "REJECTED", label: "Closed", count: counts.rejected },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-10 sm:min-h-8 px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                statusFilter === tab.id
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                statusFilter === tab.id ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Ticket List */}
      {loading ? (
        <div className="py-24 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
          Loading your grievance history...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 border border-dashed border-border rounded-3xl bg-card/40 text-center space-y-3">
          <FileText className="h-8 w-8 text-muted-foreground mx-auto" />
          <h3 className="text-sm font-bold text-foreground">No Petitions Found</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            {query || statusFilter !== "ALL"
              ? "No tickets match your search parameters. Try adjusting your query or filters."
              : "You have not lodged any grievance petitions yet."}
          </p>
          {!query && statusFilter === "ALL" && (
            <Link
              href="/student/grievances/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition mt-2"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create First Ticket</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((t) => {
            const isExpanded = expandedId === t.id;
            return (
              <div
                key={t.id}
                className="rounded-3xl border border-border bg-card shadow-xs overflow-hidden transition hover:border-primary/40"
              >
                {/* Main Card Overview */}
                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        {t.ticketNumber}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          t.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            : t.status === "REJECTED"
                            ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                            : t.status === "IN_PROGRESS"
                            ? "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                            : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                        }`}
                      >
                        {t.status === "RESOLVED" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : t.status === "REJECTED" ? (
                          <XCircle className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        <span>{t.status.replace("_", " ")}</span>
                      </span>

                      <span className="text-[10px] font-mono text-muted-foreground font-semibold px-2 py-0.5 rounded bg-muted border border-border">
                        {t.category}
                      </span>

                      {t.subcategory && (
                        <span className="text-[10px] font-mono text-primary font-semibold px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
                          {t.subcategory}
                        </span>
                      )}

                      <span
                        className={`text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded ${
                          t.urgency.toUpperCase() === "HIGH" || t.urgency.toUpperCase() === "CRITICAL"
                            ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                            : "bg-muted text-muted-foreground border border-border"
                        }`}
                      >
                        {t.urgency}
                      </span>
                    </div>

                    <span
                      className="text-[11px] font-mono text-muted-foreground flex items-center gap-1"
                      suppressHydrationWarning
                    >
                      <Calendar className="h-3 w-3" />
                      {new Date(t.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  {/* Body Description */}
                  <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">
                    {t.description}
                  </p>

                  {/* Official Remarks / Authority Note */}
                  {t.adminRemarks && (
                    <div className="p-3.5 rounded-2xl border border-border bg-muted/30 space-y-1">
                      <span className="text-[10px] font-mono font-bold text-primary uppercase tracking-wider block">
                        Official Desk Directive / Remarks
                      </span>
                      <p className="text-xs text-foreground font-medium leading-relaxed">
                        {t.adminRemarks}
                      </p>
                    </div>
                  )}

                  {/* Desk Assignment Metadata & History Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/60 text-xs">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <UserCheck className="h-3.5 w-3.5 text-primary" />
                      <span>
                        Routed Authority:{" "}
                        <strong className="text-foreground">
                          {t.assignedStaff?.fullName || "Assigned Department Desk"}
                        </strong>{" "}
                        {t.assignedStaff?.designation && `(${t.assignedStaff.designation})`}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleExpand(t.id)}
                      className="inline-flex items-center gap-1.5 min-h-10 sm:min-h-8 font-bold text-primary hover:underline cursor-pointer"
                    >
                      <span>Audit Trail ({t.history.length})</span>
                      {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Collapsible Timeline History */}
                {isExpanded && (
                  <div className="p-5 sm:p-6 bg-muted/20 border-t border-border space-y-4">
                    <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
                      Chronological Milestone Trail
                    </h4>

                    {t.history.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">
                        No state changes recorded yet. Awaiting initial officer triage.
                      </p>
                    ) : (
                      <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                        {t.history.map((h) => (
                          <div key={h.id} className="relative space-y-1">
                            {/* Circle Dot */}
                            <div className="absolute -left-[29px] top-1 h-3 w-3 rounded-full border-2 border-card bg-primary ring-2 ring-primary/20" />

                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-foreground">
                                {h.actorName}{" "}
                                <span className="font-mono text-[10px] text-muted-foreground uppercase">
                                  [{h.actorRole}]
                                </span>
                              </span>
                              <span
                                className="font-mono text-[10px] text-muted-foreground"
                                suppressHydrationWarning
                              >
                                {new Date(h.createdAt).toLocaleString()}
                              </span>
                            </div>

                            <div className="text-[11px] font-mono text-muted-foreground">
                              Status Transition:{" "}
                              <span className="text-foreground font-semibold">{h.fromStatus}</span> →{" "}
                              <span className="text-primary font-bold">{h.toStatus}</span>
                            </div>

                            {h.remarks && (
                              <p className="text-xs text-foreground bg-card p-2.5 rounded-xl border border-border/80">
                                {h.remarks}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}