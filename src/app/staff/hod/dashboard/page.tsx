"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Users,
  GraduationCap,
  LifeBuoy,
  BookOpen,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface OverviewData {
  department: {
    id: string | null;
    name: string;
    code: string;
  };
  metrics: {
    facultyCount: number;
    sharedFacultyCount: number;
    studentCount: number;
    pendingTicketsCount: number;
    subjectsCount: number;
  };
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

export default function HodDashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/hod/overview");
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to load HOD overview:", err);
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
        Loading department overview...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Department overview could not be loaded. Please ensure an HOD appointment is assigned.
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5 sm:pb-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground break-words">
              Department of {data.department.name}
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              {data.department.code}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Head of Department Administration & Grievance Control Center
          </p>
        </div>

        <button
          onClick={fetchOverview}
          className="w-full sm:w-auto min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-card text-xs font-semibold hover:bg-muted transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Total Faculty</span>
            <Users className="h-4 w-4 text-indigo-600 shrink-0" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.facultyCount}</div>
          <p className="text-[11px] text-muted-foreground">
            +{data.metrics.sharedFacultyCount} shared cross-department
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Enrolled Students</span>
            <GraduationCap className="h-4 w-4 text-emerald-600 shrink-0" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.studentCount}</div>
          <p className="text-[11px] text-muted-foreground">Active in Department</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Pending Tickets</span>
            <LifeBuoy className="h-4 w-4 text-amber-600 shrink-0" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.pendingTicketsCount}</div>
          <p className="text-[11px] text-muted-foreground">Requires HOD review</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Curriculum Subjects</span>
            <BookOpen className="h-4 w-4 text-blue-600 shrink-0" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.subjectsCount}</div>
          <p className="text-[11px] text-muted-foreground">Registered in Catalog</p>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/staff/hod/faculty"
          className="p-4 sm:p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between gap-3 group"
        >
          <div className="min-w-0">
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Faculty Directory</h3>
            <p className="text-xs text-muted-foreground mt-0.5">View assignments & guest faculty</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition shrink-0" />
        </Link>

        <Link
          href="/staff/hod/students"
          className="p-4 sm:p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between gap-3 group"
        >
          <div className="min-w-0">
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Student Directory</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Filter by semester and roll number</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition shrink-0" />
        </Link>

        <Link
          href="/staff/hod/complaints"
          className="p-4 sm:p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between gap-3 group"
        >
          <div className="min-w-0">
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Department Tickets</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Resolve academic issues</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition shrink-0" />
        </Link>
      </div>

      {/* Recent Department Grievances */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-sm font-bold">Recent Academic Grievances</h2>
            <p className="text-xs text-muted-foreground">Department complaints requiring action</p>
          </div>
          <Link
            href="/staff/hod/complaints"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline py-1 shrink-0"
          >
            View All Tickets
          </Link>
        </div>

        {data.recentTickets.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
            No grievances currently filed under this department.
          </div>
        ) : (
          <>
            {/* Mobile Grievance Cards */}
            <div className="md:hidden space-y-3">
              {data.recentTickets.map((t) => (
                <div
                  key={t.id}
                  className="p-3.5 rounded-xl border border-border bg-background space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-foreground block">{t.ticketNumber}</span>
                      <span className="font-medium text-foreground">
                        {t.studentName}{" "}
                        <span className="text-muted-foreground font-mono text-[10px]">({t.rollNumber})</span>
                      </span>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        t.status === "RESOLVED"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-amber-500/10 text-amber-600"
                      }`}
                    >
                      {t.status === "RESOLVED" ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {t.status}
                    </span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed line-clamp-2">{t.description}</p>
                  <div className="flex items-center justify-between pt-1 border-t border-border/60 text-[11px]">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        t.urgency === "High"
                          ? "bg-rose-500/10 text-rose-600"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {t.urgency}
                    </span>
                    <span className="text-muted-foreground">{new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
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
                        {t.status === "RESOLVED" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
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