"use client";

import React, { useState } from "react";
import {
  LifeBuoy,
  Search,
  CheckCircle2,
  Clock,
  User,
  Building,
  FileCheck,
  AlertTriangle,
} from "lucide-react";

interface Grievance {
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

interface Props {
  initialTickets: Grievance[];
}

export function RegistrarComplaintsConsole({ initialTickets }: Props) {
  const [tickets, setTickets] = useState<Grievance[]>(initialTickets);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (id: string, nextStatus: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/staff/grievances/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) {
        setTickets((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t))
        );
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredTickets = tickets.filter((t) => {
    const matchesSearch =
      t.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.rollNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 text-foreground pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-primary text-[10px] font-mono uppercase tracking-widest font-extrabold mb-1">
              <LifeBuoy className="h-3.5 w-3.5" />
              <span>Administrative Redressal</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Registrar Desk Petitions & Inquiries
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Resolve student registry petitions, enrolment disputes, scholarship verifications, and duplicate ID requests
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono bg-muted p-2.5 rounded-xl border border-border self-start sm:self-auto shrink-0">
            <span>Open Tickets:</span>
            <strong className="text-foreground">
              {tickets.filter((t) => t.status !== "RESOLVED").length}
            </strong>
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ticket #, roll no, or description..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-card text-base sm:text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary shadow-inner"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 px-4 rounded-xl border border-border bg-card text-base sm:text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending Triage</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved & Closed</option>
        </select>
      </div>

      {/* Mobile Petitions Cards */}
      <div className="md:hidden space-y-3">
        {filteredTickets.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card py-16 px-4 text-center text-muted-foreground text-xs shadow-xs">
            No administrative tickets match the current criteria.
          </div>
        ) : (
          filteredTickets.map((t) => (
            <div key={t.id} className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-primary block">{t.ticketNumber}</span>
                  <span className="font-mono text-[10px] text-muted-foreground" suppressHydrationWarning>
                    {new Date(t.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <span
                  className={`inline-block px-2.5 py-1 rounded text-[10px] font-mono font-extrabold uppercase ${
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
                <div className="text-[10px] text-muted-foreground uppercase font-mono">
                  {t.subcategory || "General Petition"}
                </div>
              </div>
              <p className="text-foreground leading-relaxed">{t.description}</p>
              {t.adminRemarks && (
                <p className="text-[11px] text-primary italic font-mono">Note: {t.adminRemarks}</p>
              )}
              <div className="pt-2 border-t border-border">
                <select
                  value={t.status}
                  disabled={updatingId === t.id}
                  onChange={(e) => handleStatusChange(t.id, e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-base sm:text-[11px] font-bold text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer disabled:opacity-50"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="IN_PROGRESS">IN PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Tickets Table */}
      <div className="hidden md:block rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse text-xs">
            <thead className="bg-muted/50 border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="py-4 px-5">Ticket / Date</th>
                <th className="py-4 px-5">Student / Roll</th>
                <th className="py-4 px-5">Category & Subject</th>
                <th className="py-4 px-5">Petition Details</th>
                <th className="py-4 px-5">Urgency</th>
                <th className="py-4 px-5">Action Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted-foreground text-xs">
                    No administrative tickets match the current criteria.
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-muted/50 transition">
                    <td className="py-4 px-5">
                      <span className="font-mono text-xs font-bold text-primary block">
                        {t.ticketNumber}
                      </span>
                      <span
                        className="font-mono text-[10px] text-muted-foreground"
                        suppressHydrationWarning
                      >
                        {new Date(t.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-bold text-foreground">{t.studentName}</div>
                      <div className="font-mono text-[11px] text-muted-foreground">{t.rollNumber}</div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-semibold text-foreground">{t.category}</div>
                      <div className="text-[10px] text-muted-foreground uppercase font-mono">
                        {t.subcategory || "General Petition"}
                      </div>
                    </td>
                    <td className="py-4 px-5 max-w-sm">
                      <p className="text-foreground leading-relaxed line-clamp-2">{t.description}</p>
                      {t.adminRemarks && (
                        <p className="text-[10px] text-primary italic mt-1 font-mono">
                          Note: {t.adminRemarks}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`inline-block px-2.5 py-1 rounded text-[10px] font-mono font-extrabold uppercase ${
                          t.urgency.toUpperCase() === "HIGH" || t.urgency.toUpperCase() === "CRITICAL"
                            ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                            : "bg-muted text-muted-foreground border border-border"
                        }`}
                      >
                        {t.urgency}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <select
                        value={t.status}
                        disabled={updatingId === t.id}
                        onChange={(e) => handleStatusChange(t.id, e.target.value)}
                        className="h-8 px-2.5 rounded-lg border border-border bg-background text-[11px] font-bold text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer disabled:opacity-50"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="IN_PROGRESS">IN PROGRESS</option>
                        <option value="RESOLVED">RESOLVED</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}