"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Users,
  Building2,
  LifeBuoy,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Award,
  Layers,
} from "lucide-react";

interface FacultyOverview {
  faculty: {
    id: string;
    fullName: string;
    employeeId: string;
    email: string;
    designation: string;
    employmentType: string;
  };
  departments: Array<{
    id: string;
    name: string;
    code: string;
    isPrimary: boolean;
  }>;
  subjects: Array<{
    id: string;
    code: string;
    name: string;
    semester: number;
    department: string;
    departmentCode: string;
  }>;
  metrics: {
    totalSubjects: number;
    totalDepartments: number;
    approxEnrolledStudents: number;
    pendingTicketsCount: number;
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

export default function FacultyDashboardPage() {
  const [data, setData] = useState<FacultyOverview | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/faculty/overview");
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to load faculty overview:", err);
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
        Loading faculty workspace...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Workspace data could not be loaded. Please ensure an active faculty assignment exists.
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
              Welcome, {data.faculty.fullName}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              {data.faculty.employmentType} FACULTY
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5 break-words">
            {data.faculty.designation} • Employee ID: <strong className="font-mono text-foreground">{data.faculty.employeeId}</strong>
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

      {/* Metrics Row */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Teaching Subjects</span>
            <BookOpen className="h-4 w-4 text-indigo-600 shrink-0" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.totalSubjects}</div>
          <p className="text-[11px] text-muted-foreground">Assigned curriculum courses</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Departments</span>
            <Layers className="h-4 w-4 text-blue-600 shrink-0" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.totalDepartments}</div>
          <p className="text-[11px] text-muted-foreground">Primary & cross-appointed</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Class Strength</span>
            <Users className="h-4 w-4 text-emerald-600 shrink-0" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.approxEnrolledStudents}</div>
          <p className="text-[11px] text-muted-foreground">Students across active classes</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Assigned Tickets</span>
            <LifeBuoy className="h-4 w-4 text-amber-600 shrink-0" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.pendingTicketsCount}</div>
          <p className="text-[11px] text-muted-foreground">Awaiting faculty response</p>
        </div>
      </div>

      {/* Departments & Subjects Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Associations */}
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Building2 className="h-4 w-4 text-indigo-600 shrink-0" />
            Associated Departments
          </h2>
          <div className="space-y-2">
            {data.departments.map((dept) => (
              <div
                key={dept.id}
                className="p-3.5 rounded-xl border border-border bg-background flex flex-wrap items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-foreground">{dept.name}</h3>
                  <span className="font-mono text-[10px] text-muted-foreground">{dept.code}</span>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                    dept.isPrimary
                      ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                  }`}
                >
                  {dept.isPrimary ? "Primary Department" : "Shared Cross-Appointment"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Assigned Subjects */}
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-indigo-600 shrink-0" />
              Teaching Subjects ({data.subjects.length})
            </h2>
            <Link
              href="/staff/faculty/classes"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline py-1"
            >
              View Rosters
            </Link>
          </div>

          {data.subjects.length === 0 ? (
            <div className="p-6 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
              No subjects currently mapped to your teaching profile.
            </div>
          ) : (
            <div className="space-y-2">
              {data.subjects.map((sub) => (
                <div
                  key={sub.id}
                  className="p-3 rounded-xl border border-border bg-background flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-foreground break-words">{sub.name}</h3>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="font-mono text-[10px] bg-muted px-1.5 py-0.5 rounded">
                        {sub.code}
                      </span>
                      <span className="text-[11px] text-muted-foreground">Semester {sub.semester}</span>
                    </div>
                  </div>
                  <span className="text-[11px] text-muted-foreground font-medium shrink-0">
                    {sub.departmentCode}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Tickets */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-sm font-bold">Assigned Student Queries & Grievances</h2>
            <p className="text-xs text-muted-foreground">Tickets directed to you for academic resolution</p>
          </div>
          <Link
            href="/staff/faculty/complaints"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline py-1 shrink-0"
          >
            Manage All
          </Link>
        </div>

        {data.recentTickets.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
            No unresolved tickets currently assigned to you.
          </div>
        ) : (
          <>
            {/* Mobile Ticket Cards */}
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
                      {t.status === "RESOLVED" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      {t.status}
                    </span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed line-clamp-2">{t.description}</p>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/60">
                    <span>{t.category}</span>
                    <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>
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
                  <th className="p-3">Category</th>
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
                    <td className="p-3">{t.category}</td>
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