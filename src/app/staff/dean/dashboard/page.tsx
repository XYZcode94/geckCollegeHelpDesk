"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Building2,
  Users,
  AlertTriangle,
  RefreshCw,
  Loader2,
  ArrowUpRight,
  ShieldAlert,
} from "lucide-react";

interface DeanData {
  metrics: {
    totalDepartments: number;
    totalStudents: number;
    totalFaculty: number;
    escalatedTicketsCount: number;
  };
  departments: Array<{
    id: string;
    code: string;
    name: string;
    hodName: string;
    hodEmail: string | null;
    facultyCount: number;
    subjectCount: number;
  }>;
  criticalTickets: Array<{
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

export default function DeanDashboardPage() {
  const [data, setData] = useState<DeanData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/dean/overview");
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to load Dean overview:", err);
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
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
        Loading Dean Academic Operations Desk...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Dean academic desk could not be loaded. Please ensure an active Dean appointment exists.
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 pb-16">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <div className="flex items-center gap-1.5 text-primary text-[10px] font-mono uppercase tracking-widest font-extrabold">
                <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                <span>Executive Academic Council</span>
              </div>
              <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-extrabold uppercase tracking-wider bg-accent text-accent-foreground border border-primary/25">
                DEAN OF ACADEMICS
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Office of the Dean (Academic Affairs)
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Curricular compliance, departmental governance, academic performance standards, and priority escalations
            </p>
          </div>

          <button
            type="button"
            onClick={fetchOverview}
            className="w-full sm:w-auto min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-muted/60 text-xs font-bold text-foreground hover:bg-muted transition cursor-pointer shadow-xs shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5 text-primary" />
            <span>Refresh Overview</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Academic Departments</span>
            <Building2 className="h-4 w-4 text-primary shrink-0" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{data.metrics.totalDepartments}</div>
          <p className="text-[11px] text-muted-foreground">Governed institutional units</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Enrolled Students</span>
            <GraduationCap className="h-4 w-4 text-emerald-500 shrink-0" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{data.metrics.totalStudents}</div>
          <p className="text-[11px] text-muted-foreground">Across all batches and semesters</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Faculty Strength</span>
            <Users className="h-4 w-4 text-primary shrink-0" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{data.metrics.totalFaculty}</div>
          <p className="text-[11px] text-muted-foreground">Active professors & lecturers</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Critical Escalations</span>
            <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{data.metrics.escalatedTicketsCount}</div>
          <p className="text-[11px] text-muted-foreground">Pending Dean directive / intervention</p>
        </div>
      </div>

      {/* Quick Escalation Link */}
      <Link
        href="/staff/dean/complaints"
        className="p-4 sm:p-5 rounded-2xl border border-border bg-card hover:border-primary/40 transition flex items-center justify-between gap-3 group shadow-xs"
      >
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 shrink-0">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition">
              Review High-Urgency Academic & Disciplinary Escalations
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Issue executive Dean directives, reassign inquiry leads, and adjudicate examination petitions
            </p>
          </div>
        </div>
        <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition shrink-0" />
      </Link>

      {/* Department Roster */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-foreground">Academic Department Jurisdictions</h2>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {data.departments.map((dept) => (
            <div
              key={dept.id}
              className="p-3.5 rounded-xl border border-border bg-background space-y-2 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono font-bold text-primary">{dept.code}</span>
                  <div className="font-semibold text-foreground break-words mt-0.5">{dept.name}</div>
                </div>
              </div>
              <div className="pt-2 border-t border-border/60 space-y-1">
                <div className="text-muted-foreground">
                  HOD: <strong className="text-foreground">{dept.hodName}</strong>
                </div>
                {dept.hodEmail && (
                  <div className="text-[11px] text-muted-foreground font-mono break-all">{dept.hodEmail}</div>
                )}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border/60 text-[11px]">
                <span className="text-muted-foreground">{dept.facultyCount} Members</span>
                <span className="text-muted-foreground font-mono">{dept.subjectCount} Subjects</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-xs border-collapse">
            <thead className="border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground bg-muted/30">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Department Name</th>
                <th className="py-3 px-4">Assigned Head (HOD)</th>
                <th className="py-3 px-4">Faculty Strength</th>
                <th className="py-3 px-4">Curriculum Courses</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.departments.map((dept) => (
                <tr key={dept.id} className="hover:bg-muted/30 transition">
                  <td className="py-3 px-4 font-mono font-bold text-primary">{dept.code}</td>
                  <td className="py-3 px-4 font-semibold text-foreground">{dept.name}</td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-foreground">{dept.hodName}</span>
                    {dept.hodEmail && (
                      <span className="block text-[11px] text-muted-foreground font-mono">{dept.hodEmail}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">{dept.facultyCount} Members</td>
                  <td className="py-3 px-4 text-muted-foreground font-mono">{dept.subjectCount} Subjects</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Critical Escalated Tickets List */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-foreground">Pending Dean Interventions</h2>
          <Link href="/staff/dean/complaints" className="text-xs font-bold text-primary hover:underline py-1">
            View All Escalations →
          </Link>
        </div>

        {data.criticalTickets.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-2xl text-center text-xs text-muted-foreground">
            No critical escalations pending review.
          </div>
        ) : (
          <div className="space-y-2.5">
            {data.criticalTickets.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-xl border border-border bg-background flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs hover:border-primary/40 transition"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-mono text-[11px] font-bold text-primary">{t.ticketNumber}</span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider bg-rose-500/10 text-rose-500 border border-rose-500/20">
                      {t.urgency} Priority
                    </span>
                    <span className="text-[10px] text-muted-foreground font-semibold uppercase">{t.category}</span>
                  </div>
                  <p className="text-xs text-foreground truncate font-medium">{t.description}</p>
                  <span className="text-[11px] text-muted-foreground font-mono">
                    From: {t.studentName} ({t.rollNumber})
                  </span>
                </div>
                <span
                  className="text-[10px] font-mono text-muted-foreground whitespace-nowrap"
                  suppressHydrationWarning
                >
                  {new Date(t.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}