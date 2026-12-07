"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  AlertTriangle,
  DoorOpen,
  RefreshCw,
  Loader2,
  ArrowUpRight,
  PlusCircle,
} from "lucide-react";

interface SecurityOverview {
  metrics: {
    activeVisitorsCount: number;
    todayTotalEntries: number;
    openIncidentsCount: number;
  };
  recentVisitors: Array<{
    id: string;
    visitorName: string;
    visitorPhone: string;
    purpose: string;
    whomToMeet: string;
    status: string;
    entryTime: string;
  }>;
  recentIncidents: Array<{
    id: string;
    incidentNumber: string;
    title: string;
    location: string;
    severity: string;
    status: string;
    createdAt: string;
  }>;
}

export default function SecurityDashboardPage() {
  const [data, setData] = useState<SecurityOverview | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/security/overview");
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to load security overview:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  if (loading) {
    return (
      <div className="py-24 text-center text-xs text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
        Connecting to Campus Gate Operations Center...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Security desk could not be loaded. Please ensure an active Guard or Staff assignment exists.
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Campus Security & Gatehouse Operations
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 shrink-0">
              CAMPUS WATCH
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Gate entry control, visitor badge passes, vehicle logs, and security dispatch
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

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Visitors Inside Campus</span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.activeVisitorsCount}</div>
          <p className="text-[11px] text-muted-foreground">Currently on-premises</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Total Entries Today</span>
            <DoorOpen className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.todayTotalEntries}</div>
          <p className="text-[11px] text-muted-foreground">Checked in since 00:00 AM</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Open Incidents</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.openIncidentsCount}</div>
          <p className="text-[11px] text-muted-foreground">Under active investigation</p>
        </div>
      </div>

      {/* Quick Action Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/staff/security/visitors"
          className="p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between group"
        >
          <div>
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Visitor Register & Pass Desk</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Issue entry badges, inspect vehicles, and check out visitors</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition" />
        </Link>

        <Link
          href="/staff/security/incidents"
          className="p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between group"
        >
          <div>
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Security Incident Reports</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Report property issues, boundary alerts, and watchman logs</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition" />
        </Link>
      </div>

      {/* Visitors List */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-sm font-bold">Recent Gate Entries</h2>
          <Link href="/staff/security/visitors" className="text-xs font-semibold text-indigo-600 hover:underline self-start sm:self-auto">
            View All Entries
          </Link>
        </div>

        {data.recentVisitors.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
            No gate entries recorded today.
          </div>
        ) : (
          <>
            {/* Mobile Visitor Cards */}
            <div className="md:hidden space-y-3">
              {data.recentVisitors.map((v) => (
                <div key={v.id} className="rounded-xl border border-border bg-background p-4 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground break-words">{v.visitorName}</p>
                      <p className="font-mono text-muted-foreground">{v.visitorPhone}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        v.status === "INSIDE"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {v.status}
                    </span>
                  </div>
                  <p className="text-muted-foreground">{v.purpose}</p>
                  <div className="flex flex-wrap justify-between gap-2 text-[11px] text-muted-foreground pt-1 border-t border-border/60">
                    <span className="font-medium text-foreground">Visiting: {v.whomToMeet}</span>
                    <span>{new Date(v.entryTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[660px] text-left text-xs">
              <thead className="border-b border-border text-muted-foreground bg-muted/20">
                <tr>
                  <th className="p-3">Visitor Name</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Purpose</th>
                  <th className="p-3">Visiting</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Entry Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.recentVisitors.map((v) => (
                  <tr key={v.id} className="hover:bg-muted/30 transition">
                    <td className="p-3 font-semibold text-foreground">{v.visitorName}</td>
                    <td className="p-3 font-mono text-muted-foreground">{v.visitorPhone}</td>
                    <td className="p-3 text-muted-foreground">{v.purpose}</td>
                    <td className="p-3 font-medium">{v.whomToMeet}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          v.status === "INSIDE"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {v.status}
                      </span>
                    </td>
                    <td className="p-3 text-muted-foreground whitespace-nowrap">
                      {new Date(v.entryTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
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