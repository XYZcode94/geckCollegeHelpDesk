"use client";

import React, { useState } from "react";
import {
  Wrench,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  User,
  MapPin,
  ExternalLink,
} from "lucide-react";

interface Workorder {
  id: string;
  ticketNumber: string;
  studentName: string;
  rollNumber: string;
  category: string;
  subcategory: string | null;
  urgency: string;
  description: string;
  context: string | null;
  status: string;
  adminRemarks: string | null;
  createdAt: string;
}

interface Props {
  initialWorkorders: Workorder[];
}

export function EstateWorkordersConsole({ initialWorkorders }: Props) {
  const [workorders, setWorkorders] = useState<Workorder[]>(initialWorkorders);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleUpdateStatus = async (ticketId: string, nextStatus: string) => {
    setUpdatingId(ticketId);
    try {
      const res = await fetch(`/api/staff/grievances/${ticketId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) {
        setWorkorders((prev) =>
          prev.map((w) => (w.id === ticketId ? { ...w, status: nextStatus } : w))
        );
      }
    } catch (err) {
      console.error("Failed to update workorder status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredWorkorders = workorders.filter((w) => {
    const matchesSearch =
      w.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || w.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 text-foreground pb-12">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-widest text-primary font-bold mb-1 block">
              Physical Asset Management
            </span>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Estate & Maintenance Workorders
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Civil, electrical, plumbing, and structural maintenance requests across campus blocks
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono bg-muted p-2.5 rounded-xl border border-border self-start sm:self-center shrink-0">
            <Wrench className="h-4 w-4 text-primary shrink-0" />
            <span>Active Tickets: {workorders.length}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ticket #, reporter, or issue description..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-card text-base sm:text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition shadow-inner"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 px-4 rounded-xl border border-border bg-card text-base sm:text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition cursor-pointer"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending Triage</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
        </select>
      </div>

      {/* Mobile Workorder Cards */}
      <div className="md:hidden space-y-3">
        {filteredWorkorders.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground text-xs shadow-sm">
            No maintenance workorders match the selected filters.
          </div>
        ) : (
          filteredWorkorders.map((w) => (
            <div
              key={w.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm space-y-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono font-bold text-primary block">{w.ticketNumber}</span>
                  <span
                    className="font-mono text-[10px] text-muted-foreground"
                    suppressHydrationWarning
                  >
                    {new Date(w.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <span
                  className={`shrink-0 inline-block px-2.5 py-1 rounded text-[10px] font-mono font-extrabold uppercase ${
                    w.urgency.toUpperCase() === "HIGH" || w.urgency.toUpperCase() === "CRITICAL"
                      ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                      : "bg-muted text-muted-foreground border border-border"
                  }`}
                >
                  {w.urgency}
                </span>
              </div>

              <div className="space-y-1 pt-2 border-t border-border/60">
                <div className="font-semibold text-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-primary shrink-0" />
                  <span className="break-words">{w.context || "Campus General"}</span>
                </div>
                <div className="text-[10px] text-muted-foreground uppercase font-mono">
                  {w.subcategory || w.category}
                </div>
                <div className="pt-1">
                  <span className="font-bold text-foreground">{w.studentName}</span>{" "}
                  <span className="font-mono text-[11px] text-muted-foreground">({w.rollNumber})</span>
                </div>
              </div>

              <p className="text-foreground leading-relaxed break-words">{w.description}</p>
              {w.adminRemarks && (
                <p className="text-[10px] text-primary italic font-mono break-words">
                  Action: {w.adminRemarks}
                </p>
              )}

              <div className="pt-2 border-t border-border/60">
                <select
                  value={w.status}
                  disabled={updatingId === w.id}
                  onChange={(e) => handleUpdateStatus(w.id, e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-base sm:text-xs font-bold text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer disabled:opacity-50"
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

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse text-xs">
            <thead className="bg-muted/50 border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="py-4 px-5">Ticket / Date</th>
                <th className="py-4 px-5">Location / Context</th>
                <th className="py-4 px-5">Reporter</th>
                <th className="py-4 px-5">Issue Details</th>
                <th className="py-4 px-5">Urgency</th>
                <th className="py-4 px-5">Workorder Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredWorkorders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted-foreground text-xs">
                    No maintenance workorders match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredWorkorders.map((w) => (
                  <tr key={w.id} className="hover:bg-muted/50 transition">
                    <td className="py-4 px-5">
                      <span className="font-mono text-xs font-bold text-primary block">
                        {w.ticketNumber}
                      </span>
                      <span
                        className="font-mono text-[10px] text-muted-foreground"
                        suppressHydrationWarning
                      >
                        {new Date(w.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-semibold text-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-primary shrink-0" />
                        <span>{w.context || "Campus General"}</span>
                      </div>
                      <div className="text-[10px] text-muted-foreground uppercase font-mono">
                        {w.subcategory || w.category}
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-bold text-foreground">{w.studentName}</div>
                      <div className="font-mono text-[11px] text-muted-foreground">{w.rollNumber}</div>
                    </td>
                    <td className="py-4 px-5 max-w-sm">
                      <p className="text-foreground leading-relaxed line-clamp-2">{w.description}</p>
                      {w.adminRemarks && (
                        <p className="text-[10px] text-primary italic mt-1 font-mono">
                          Action: {w.adminRemarks}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`inline-block px-2.5 py-1 rounded text-[10px] font-mono font-extrabold uppercase ${
                          w.urgency.toUpperCase() === "HIGH" || w.urgency.toUpperCase() === "CRITICAL"
                            ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                            : "bg-muted text-muted-foreground border border-border"
                        }`}
                      >
                        {w.urgency}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <select
                        value={w.status}
                        disabled={updatingId === w.id}
                        onChange={(e) => handleUpdateStatus(w.id, e.target.value)}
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