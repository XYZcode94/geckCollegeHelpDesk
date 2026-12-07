"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sliders,
  LifeBuoy,
  Save,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Activity,
  ArrowUpRight,
  Settings2,
} from "lucide-react";

interface FacilityStatus {
  id: string;
  facilityId: string;
  facilityName: string;
  currentDetail: string;
  status: string;
  updatedAt: string;
}

interface LabOverviewData {
  staff: {
    fullName: string;
    employeeId: string;
    department: string;
    designation: string;
  };
  metrics: {
    totalLabsMonitored: number;
    pendingTicketsCount: number;
    resolvedTicketsCount: number;
  };
  facilities: FacilityStatus[];
  recentTickets: Array<{
    id: string;
    ticketNumber: string;
    studentName: string;
    rollNumber: string;
    category: string;
    urgency: string;
    status: string;
    description: string;
    createdAt: string;
  }>;
}

export default function LabDashboardPage() {
  const [data, setData] = useState<LabOverviewData | null>(null);
  const [facilities, setFacilities] = useState<FacilityStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingFacilityId, setSavingFacilityId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/lab/overview");
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json.data);
        setFacilities(json.data.facilities || []);
      }
    } catch (err) {
      console.error("Failed to load lab overview:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleUpdateFacility = async (facilityId: string) => {
    const target = facilities.find((f) => f.facilityId === facilityId);
    if (!target) return;

    setSavingFacilityId(facilityId);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/staff/lab/status", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facilityId,
          status: target.status,
          currentDetail: target.currentDetail,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setStatusMessage(`Updated ${target.facilityName} status successfully.`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setSavingFacilityId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-xs text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
        Loading laboratory operations center...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Workspace data could not be loaded. Please ensure an active Lab Assistant assignment exists.
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Laboratory & Workshop Operations
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              LAB ASSISTANT
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5 break-words">
            {data.staff.fullName} ({data.staff.employeeId}) • {data.staff.department} Laboratories
          </p>
        </div>

        <button
          onClick={fetchOverview}
          className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl border border-border bg-card text-xs font-semibold hover:bg-muted transition-colors shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {statusMessage && (
        <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Monitored Facilities</span>
            <Sliders className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.totalLabsMonitored}</div>
          <p className="text-[11px] text-muted-foreground">Active campus labs & workshops</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Pending Equipment Issues</span>
            <LifeBuoy className="h-4 w-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.pendingTicketsCount}</div>
          <p className="text-[11px] text-muted-foreground">Requires technician inspection</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Resolved Tickets</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.resolvedTicketsCount}</div>
          <p className="text-[11px] text-muted-foreground">Repaired / addressed tickets</p>
        </div>
      </div>

      {/* Live Facility Status Controls */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-600" />
              Live Lab Availability & Broadcast Feeds
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Updates display immediately on the public campus status board for students and faculty.
            </p>
          </div>
        </div>

        {facilities.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
            No lab facilities currently mapped to this department.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {facilities.map((facility) => (
              <div
                key={facility.id || facility.facilityId}
                className="rounded-xl border border-border bg-background p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">{facility.facilityName}</span>
                  <span className="text-[10px] text-muted-foreground font-mono uppercase">
                    {facility.facilityId}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={facility.currentDetail || ""}
                    onChange={(e) =>
                      setFacilities((prev) =>
                        prev.map((f) =>
                          f.facilityId === facility.facilityId
                            ? { ...f, currentDetail: e.target.value }
                            : f
                        )
                      )
                    }
                    className="sm:col-span-2 min-h-11 sm:min-h-0 rounded-lg border border-border bg-muted/30 px-3 py-2 sm:py-1.5 text-base sm:text-xs outline-none focus:ring-1 focus:ring-indigo-600"
                    placeholder="e.g., Systems 1-12 operational, maintenance scheduled..."
                  />

                  <select
                    value={facility.status || "Operational"}
                    onChange={(e) =>
                      setFacilities((prev) =>
                        prev.map((f) =>
                          f.facilityId === facility.facilityId ? { ...f, status: e.target.value } : f
                        )
                      )
                    }
                    className="min-h-11 sm:min-h-0 rounded-lg border border-border bg-muted/30 px-2.5 py-2 sm:py-1.5 text-base sm:text-xs outline-none focus:ring-1 focus:ring-indigo-600"
                  >
                    <option value="Operational">Operational</option>
                    <option value="Active">Active</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Full Capacity">Full Capacity</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => handleUpdateFacility(facility.facilityId)}
                    disabled={savingFacilityId === facility.facilityId}
                    className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition shadow-sm"
                  >
                    <Save className="h-3 w-3" />
                    <span>
                      {savingFacilityId === facility.facilityId ? "Broadcasting..." : "Save Feed"}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Lab Grievances Table */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold">Recent Lab & Equipment Complaints</h2>
            <p className="text-xs text-muted-foreground">Broken hardware, network drops, or safety issues</p>
          </div>
          <Link
            href="/staff/lab/complaints"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline self-start sm:self-auto"
          >
            Manage All
          </Link>
        </div>

        {data.recentTickets.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
            No lab equipment issues currently reported.
          </div>
        ) : (
          <>
            {/* Mobile Recent Lab Tickets */}
            <div className="md:hidden space-y-3">
              {data.recentTickets.map((t) => (
                <div key={t.id} className="rounded-xl border border-border bg-background p-4 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-foreground">{t.ticketNumber}</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          t.urgency === "High"
                            ? "bg-rose-500/10 text-rose-600"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {t.urgency}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          t.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-amber-500/10 text-amber-600"
                        }`}
                      >
                        {t.status === "RESOLVED" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        {t.status}
                      </span>
                    </div>
                  </div>
                  <div className="font-medium">
                    {t.studentName}{" "}
                    <span className="text-muted-foreground font-mono text-[10px]">({t.rollNumber})</span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{t.description}</p>
                  <p className="text-muted-foreground text-[11px]">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[660px] text-left text-xs">
              <thead className="border-b border-border text-muted-foreground bg-muted/20">
                <tr>
                  <th className="p-3">Ticket No</th>
                  <th className="p-3">Student</th>
                  <th className="p-3">Urgency</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.recentTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-muted/30 transition">
                    <td className="p-3 font-mono font-bold text-foreground">{t.ticketNumber}</td>
                    <td className="p-3 font-medium">
                      {t.studentName}{" "}
                      <span className="text-muted-foreground font-mono text-[10px]">({t.rollNumber})</span>
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          t.urgency === "High"
                            ? "bg-rose-500/10 text-rose-600"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {t.urgency}
                      </span>
                    </td>
                    <td className="p-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          t.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-amber-500/10 text-amber-600"
                        }`}
                      >
                        {t.status === "RESOLVED" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        {t.status}
                      </span>
                    </td>
                    <td className="p-3 max-w-xs truncate text-muted-foreground">{t.description}</td>
                    <td className="p-3 text-muted-foreground whitespace-nowrap">
                      {new Date(t.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}