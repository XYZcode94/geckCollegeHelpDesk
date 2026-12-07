"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Users,
  Building2,
  BellRing,
  LifeBuoy,
  Clock,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ArrowUpRight,
  ShieldCheck,
  Tag,
  AlertTriangle,
} from "lucide-react";

interface RegistrarData {
  metrics: {
    totalStudents: number;
    totalStaff: number;
    totalDepartments: number;
    activeNoticesCount: number;
    pendingAdminTickets: number;
  };
  recentNotices: Array<{
    id: string;
    title: string;
    category: string;
    isImportant: boolean;
    date: string;
  }>;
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

export default function RegistrarDashboardPage() {
  const [data, setData] = useState<RegistrarData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/registrar/overview");
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to load registrar overview:", err);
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
        Loading administrative overview...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Administrative workspace could not be loaded. Please ensure an active Registrar or Dean appointment exists.
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Office of the Registrar & Dean
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 shrink-0">
              ACADEMIC & ADMIN OVERSIGHT
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Institutional Master Records, Circular Broadcast, and Administrative Grievances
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
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Active Students</span>
            <GraduationCap className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.totalStudents}</div>
          <p className="text-[11px] text-muted-foreground">Enrolled on Campus</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Staff & Faculty</span>
            <Users className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.totalStaff}</div>
          <p className="text-[11px] text-muted-foreground">Active Personnel</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Departments</span>
            <Building2 className="h-4 w-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.totalDepartments}</div>
          <p className="text-[11px] text-muted-foreground">Academic Units</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Circulars</span>
            <BellRing className="h-4 w-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.activeNoticesCount}</div>
          <p className="text-[11px] text-muted-foreground">Live Public Notices</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Pending Tickets</span>
            <LifeBuoy className="h-4 w-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.pendingAdminTickets}</div>
          <p className="text-[11px] text-muted-foreground">Admin/Faculty Issues</p>
        </div>
      </div>

      {/* Quick Action Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/staff/registrar/notices"
          className="p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between group"
        >
          <div>
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Circular & Notice Broadcast</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Publish advisories, upload circulars, remove notices</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition" />
        </Link>

        <Link
          href="/staff/registrar/complaints"
          className="p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between group"
        >
          <div>
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Administrative Grievances</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Reassign tickets, update remarks, escalate complaints</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition" />
        </Link>
      </div>

      {/* Circulars & Complaints Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Notices */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <BellRing className="h-4 w-4 text-indigo-600" />
              Latest Campus Notices
            </h2>
            <Link
              href="/staff/registrar/notices"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Manage Board
            </Link>
          </div>

          {data.recentNotices.length === 0 ? (
            <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
              No notices currently posted.
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.recentNotices.map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-xl border border-border bg-background flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      {n.isImportant && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                          Priority
                        </span>
                      )}
                      <span className="text-[10px] text-muted-foreground font-semibold">{n.category}</span>
                    </div>
                    <h3 className="text-xs font-semibold text-foreground truncate">{n.title}</h3>
                  </div>
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                    {new Date(n.date).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Administrative Tickets */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <LifeBuoy className="h-4 w-4 text-indigo-600" />
              Administrative Support Tickets
            </h2>
            <Link
              href="/staff/registrar/complaints"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Review All
            </Link>
          </div>

          {data.recentTickets.length === 0 ? (
            <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
              No pending administrative tickets.
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.recentTickets.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl border border-border bg-background flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-mono text-[10px] font-bold text-foreground">{t.ticketNumber}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                          t.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-amber-500/10 text-amber-600"
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{t.description}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}