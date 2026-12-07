"use client";

import React, { useState } from "react";
import {
  Wrench,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Building,
  RefreshCw,
  Power,
  Zap,
  Droplets,
  Flame,
} from "lucide-react";

export interface FacilityItem {
  id: string;
  facilityId: string;
  facilityName: string;
  currentDetail: string;
  status: string;
  updatedAt: string;
}

export interface MaintenanceTicket {
  id: string;
  ticketNumber: string;
  studentName: string;
  rollNumber: string;
  category: string;
  subcategory: string | null;
  urgency: string;
  description: string;
  status: string;
  createdAt: string;
}

interface Props {
  initialFacilities: FacilityItem[];
  initialTickets: MaintenanceTicket[];
}

export function EstateFacilityConsole({ initialFacilities, initialTickets }: Props) {
  const [facilities, setFacilities] = useState<FacilityItem[]>(initialFacilities);
  const [tickets, setTickets] = useState<MaintenanceTicket[]>(initialTickets);
  const [activeTab, setActiveTab] = useState<"STATUS" | "WORKORDERS">("STATUS");

  const handleToggleStatus = async (facilityId: string, currentStatus: string) => {
    const nextStatus =
      currentStatus === "Operational" || currentStatus === "OPERATIONAL"
        ? "Maintenance"
        : currentStatus === "Maintenance" || currentStatus === "DEGRADED"
        ? "Offline"
        : "Operational";

    setFacilities((prev) =>
      prev.map((item) =>
        item.facilityId === facilityId ? { ...item, status: nextStatus } : item
      )
    );

    try {
      await fetch("/api/staff/estate/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ facilityId, status: nextStatus }),
      });
    } catch (err) {
      console.error("Failed to update facility status:", err);
    }
  };

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === "operational" || s === "active") {
      return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
    }
    if (s === "maintenance" || s === "degraded") {
      return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    }
    return "bg-rose-500/10 text-rose-500 border-rose-500/20";
  };

  return (
    <div className="space-y-6 text-foreground pb-12">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-primary text-[10px] font-mono uppercase tracking-widest font-extrabold mb-1">
              <Wrench className="h-3.5 w-3.5 shrink-0" />
              <span>Campus Physical Operations</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Estate & Maintenance Command Desk
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Live utility grid telemetry, building facilities status, and priority maintenance work orders
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap bg-muted p-1 rounded-xl border border-border text-xs font-bold gap-1 shrink-0 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab("STATUS")}
              className={`flex-1 sm:flex-initial min-h-10 sm:min-h-8 px-3 sm:px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === "STATUS"
                  ? "bg-primary text-primary-foreground shadow-xs font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Utility & Grid Status
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("WORKORDERS")}
              className={`flex-1 sm:flex-initial min-h-10 sm:min-h-8 px-3 sm:px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === "WORKORDERS"
                  ? "bg-primary text-primary-foreground shadow-xs font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Fault Workorders ({tickets.length})
            </button>
          </div>
        </div>
      </div>

      {activeTab === "STATUS" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {facilities.length === 0 ? (
            <div className="col-span-full py-16 text-center bg-card border border-border rounded-2xl text-muted-foreground text-xs font-medium">
              No campus facilities configured in CampusStatus ledger.
            </div>
          ) : (
            facilities.map((f) => (
              <div
                key={f.id}
                className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-xs space-y-4 hover:border-primary/40 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="font-mono text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-md bg-muted text-muted-foreground border border-border">
                      {f.facilityId}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(f.facilityId, f.status)}
                      className={`min-h-9 sm:min-h-7 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border cursor-pointer transition ${getStatusBadge(
                        f.status
                      )}`}
                      title="Click to cycle status: Operational -> Maintenance -> Offline"
                    >
                      {f.status}
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-foreground mt-3">{f.facilityName}</h3>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{f.currentDetail}</p>
                </div>

                <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground font-mono">
                  <span suppressHydrationWarning>
                    Updated: {new Date(f.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <span className="text-primary font-bold">Click status to cycle</span>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <>
          {/* Mobile Workorder Cards */}
          <div className="md:hidden space-y-3">
            {tickets.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground text-xs">
                No active estate breakdown workorders reported.
              </div>
            ) : (
              tickets.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-2xl border border-border bg-card shadow-xs space-y-2.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-primary font-bold block">{t.ticketNumber}</span>
                      <div className="font-bold text-foreground mt-0.5 break-words">{t.studentName}</div>
                      <div className="font-mono text-[11px] text-muted-foreground">{t.rollNumber}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20">
                        {t.status}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          t.urgency.toUpperCase() === "CRITICAL" || t.urgency.toUpperCase() === "HIGH"
                            ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {t.urgency}
                      </span>
                    </div>
                  </div>
                  <div className="font-semibold text-foreground pt-1 border-t border-border/60">
                    {t.category} {t.subcategory && `• ${t.subcategory}`}
                  </div>
                  <p className="text-muted-foreground leading-relaxed break-words">{t.description}</p>
                </div>
              ))
            )}
          </div>

          {/* Desktop Workorders Table */}
          <div className="hidden md:block rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left border-collapse text-xs">
              <thead className="bg-muted/50 border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="py-4 px-5">Ticket / Ref</th>
                  <th className="py-4 px-5">Reporter / Roll</th>
                  <th className="py-4 px-5">Breakdown Category</th>
                  <th className="py-4 px-5">Description</th>
                  <th className="py-4 px-5">Urgency</th>
                  <th className="py-4 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tickets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-muted-foreground text-xs">
                      No active estate breakdown workorders reported.
                    </td>
                  </tr>
                ) : (
                  tickets.map((t) => (
                    <tr key={t.id} className="hover:bg-muted/50 transition">
                      <td className="py-4 px-5 font-mono text-primary font-bold">{t.ticketNumber}</td>
                      <td className="py-4 px-5">
                        <div className="font-bold text-foreground">{t.studentName}</div>
                        <div className="font-mono text-[11px] text-muted-foreground">{t.rollNumber}</div>
                      </td>
                      <td className="py-4 px-5 font-semibold text-foreground">
                        {t.category} {t.subcategory && `• ${t.subcategory}`}
                      </td>
                      <td className="py-4 px-5 text-muted-foreground max-w-xs truncate">{t.description}</td>
                      <td className="py-4 px-5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            t.urgency.toUpperCase() === "CRITICAL" || t.urgency.toUpperCase() === "HIGH"
                              ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {t.urgency}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20">
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        </>
      )}
    </div>
  );
}