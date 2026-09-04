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
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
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
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Office of the Dean (Academic Affairs)
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              ACADEMIC GOVERNANCE
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Inter-departmental academic standards, curriculum administration, and high-level escalations
          </p>
        </div>

        <button
          onClick={fetchOverview}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-semibold hover:bg-muted transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Academic Departments</span>
            <Building2 className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.totalDepartments}</div>
          <p className="text-[11px] text-muted-foreground">Governed units</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Enrolled Students</span>
            <GraduationCap className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.totalStudents}</div>
          <p className="text-[11px] text-muted-foreground">Across all semesters</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Faculty & Lab Staff</span>
            <Users className="h-4 w-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.totalFaculty}</div>
          <p className="text-[11px] text-muted-foreground">Teaching personnel</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Escalated Grievances</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.escalatedTicketsCount}</div>
          <p className="text-[11px] text-muted-foreground">High-urgency academic queries</p>
        </div>
      </div>

      {/* Quick Navigation Card */}
      <Link
        href="/staff/dean/escalations"
        className="p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between group"
      >
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-600">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">
              Review High-Urgency Academic & Disciplinary Escalations
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Issue Dean directives, mandate department-level inquiries, and override ticket resolutions
            </p>
          </div>
        </div>
        <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition" />
      </Link>

      {/* Department Roster Table */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold">Academic Departments Overview</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border text-muted-foreground bg-muted/20">
              <tr>
                <th className="p-3">Code</th>
                <th className="p-3">Department Name</th>
                <th className="p-3">Assigned HOD</th>
                <th className="p-3">Faculty Strength</th>
                <th className="p-3">Curriculum Subjects</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.departments.map((dept) => (
                <tr key={dept.id} className="hover:bg-muted/30 transition">
                  <td className="p-3 font-mono font-bold text-foreground">{dept.code}</td>
                  <td className="p-3 font-semibold text-foreground">{dept.name}</td>
                  <td className="p-3">
                    <span className="font-medium text-foreground">{dept.hodName}</span>
                    {dept.hodEmail && (
                      <span className="block text-[11px] text-muted-foreground">{dept.hodEmail}</span>
                    )}
                  </td>
                  <td className="p-3 text-muted-foreground">{dept.facultyCount} Members</td>
                  <td className="p-3 text-muted-foreground">{dept.subjectCount} Courses</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Critical Escalated Tickets List */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">High Priority Academic Concerns</h2>
          <Link href="/staff/dean/escalations" className="text-xs font-semibold text-indigo-600 hover:underline">
            View All Escalations
          </Link>
        </div>

        {data.criticalTickets.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
            No critical escalations pending review.
          </div>
        ) : (
          <div className="space-y-2.5">
            {data.criticalTickets.map((t) => (
              <div
                key={t.id}
                className="p-3.5 rounded-xl border border-border bg-background flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-[10px] font-bold text-foreground">{t.ticketNumber}</span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-500/10 text-rose-600 border border-rose-500/20">
                      High Priority
                    </span>
                    <span className="text-[10px] text-muted-foreground font-semibold">{t.category}</span>
                  </div>
                  <p className="text-xs text-foreground truncate">{t.description}</p>
                  <span className="text-[11px] text-muted-foreground">
                    From: {t.studentName} ({t.rollNumber})
                  </span>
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
  );
}