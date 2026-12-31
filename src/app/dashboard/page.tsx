"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import BackToHome from "@/components/navigation/BackToHome";
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BadgeCheck,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  LifeBuoy,
  Loader2,
  PlusCircle,
  RefreshCw,
  User,
} from "lucide-react";

interface OverviewData {
  student: {
    fullName: string;
    rollNo: string;
    email: string;
    phone: string | null;
    gender: string | null;
    department: string;
    currentSemester: number;
    residenceType: string;
    hostelName: string | null;
    roomNumber: string | null;
    status: string;
    profileImage?: string | null;
  };
  metrics: {
    activeGrievancesCount: number;
    resolvedGrievancesCount: number;
    activeBookIssues: number;
    overdueBookIssues: number;
  };
  recentTickets: Array<{
    id: string;
    ticketNumber: string;
    category: string;
    subcategory: string | null;
    urgency: string;
    status: string;
    description: string;
    adminRemarks: string | null;
    createdAt: string;
    assignedStaff?: {
      fullName: string;
      designation: string;
      role: string;
    } | null;
  }>;
  recentTransactions: Array<{
    id: string;
    bookTitle: string;
    isbn: string;
    author: string;
    issuedDate: string;
    dueDate: string;
    status: string;
    fineAmount: number;
  }>;
}

function shortBranchName(raw?: string | null): string {
  if (!raw) return "—";
  return raw
    .replace("Computer Science & Engineering (AI & Machine Learning)", "CSE (AI & ML)")
    .replace("Computer Science & Engineering", "CSE")
    .replace("Electronics & Communication Engineering", "ECE")
    .replace("Electrical Engineering", "EE")
    .replace("Mechanical Engineering", "MECH")
    .replace("Civil Engineering", "CIVIL");
}

export default function StudentDashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/student/overview");
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to load student dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
          <span className="text-xs font-mono text-muted-foreground">SYNCING_STUDENT_DESK...</span>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-sm w-full rounded-3xl border border-border bg-card p-6 text-center space-y-3 shadow-xs">
          <AlertCircle className="mx-auto h-7 w-7 text-destructive" />
          <p className="text-sm font-bold text-foreground">Unable to load dashboard</p>
          <p className="text-xs text-muted-foreground">
            Your student portal session could not be verified. Please sign in again.
          </p>
          <Link
            href="/student/login"
            className="inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground hover:opacity-90 transition"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const { student, metrics, recentTickets, recentTransactions } = data;
  const residenceLabel =
    student.residenceType === "HOSTELLER"
      ? `${student.hostelName || "Hosteller"}${student.roomNumber ? ` · R-${student.roomNumber}` : ""}`
      : "Day Scholar";

  const quickActions = [
    { href: "/student/profile", label: "My Profile", sub: "Edit info & devices", icon: User },
    { href: "/student/grievances/new", label: "File Grievance", sub: "Report an issue", icon: PlusCircle },
    { href: "/notices", label: "Notices", sub: "Circulars & alerts", icon: Bell },
    { href: "/results", label: "Exam Results", sub: "BEU scorecards", icon: Award },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground py-6 sm:py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <BackToHome currentPage="Dashboard" className="!mb-0" />
        <button
          type="button"
          onClick={fetchOverview}
          className="inline-flex items-center gap-1.5 min-h-9 rounded-xl border border-border bg-card hover:bg-muted px-3 text-xs font-semibold text-foreground transition cursor-pointer shadow-2xs"
          aria-label="Refresh Dashboard"
        >
          <RefreshCw className="h-3.5 w-3.5 text-primary" />
          <span>Refresh</span>
        </button>
      </div>

      {/* App-Inspired Hero Identity Card */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 sm:p-7 shadow-sm">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              <div className="h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-full overflow-hidden ring-2 ring-primary/30 bg-primary/10 flex items-center justify-center text-primary">
                {student.profileImage ? (
                  <img
                    src={student.profileImage}
                    alt={student.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-8 w-8" />
                )}
              </div>
              <span
                title="Verified GECK Student"
                className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-sky-500 text-white ring-2 ring-card"
              >
                <BadgeCheck className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="min-w-0 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
                GEC Kishanganj · Student Desk
              </p>
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground break-words">
                {student.fullName}
              </h1>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <span className="font-mono text-xs text-muted-foreground">
                  {student.rollNo}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>{student.status === "ACTIVE" ? "Verified" : student.status}</span>
                </span>
                <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                  Sem {student.currentSemester}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/student/profile"
              className="flex-1 sm:flex-initial min-h-10 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/50 hover:bg-muted px-4 text-xs font-bold text-foreground transition"
            >
              <span>Manage Profile</span>
              <ChevronRight className="h-3.5 w-3.5 text-primary" />
            </Link>
            <Link
              href="/student/grievances/new"
              className="flex-1 sm:flex-initial min-h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 transition"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>File Petition</span>
            </Link>
          </div>
        </div>

        {/* 3-Cell Metadata Ribbon */}
        <div className="relative mt-6 grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-muted/40 py-3">
          <div className="flex flex-col items-center justify-center px-2 text-center min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Branch
            </span>
            <span className="mt-0.5 text-xs sm:text-sm font-bold text-foreground truncate max-w-full">
              {shortBranchName(student.department)}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center px-2 text-center min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Residence
            </span>
            <span className="mt-0.5 text-xs sm:text-sm font-bold text-foreground truncate max-w-full">
              {residenceLabel}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center px-2 text-center min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Email
            </span>
            <span className="mt-0.5 text-[11px] sm:text-xs font-mono font-medium text-muted-foreground truncate max-w-full">
              {student.email}
            </span>
          </div>
        </div>
      </section>

      {/* Quick Action Tiles */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {quickActions.map(({ href, label, sub, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5 sm:p-4 shadow-2xs hover:border-primary/40 hover:bg-muted/30 transition"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/15 group-hover:scale-105 transition-transform">
              <Icon className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-foreground truncate">{label}</p>
              <p className="text-[11px] text-muted-foreground truncate">{sub}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* 4-KPI Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 sm:p-5 rounded-3xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">Active Petitions</span>
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <LifeBuoy className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black tracking-tight text-foreground tabular-nums">
            {metrics.activeGrievancesCount}
          </div>
          <p className="text-[11px] text-muted-foreground">Pending desk review</p>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">Resolved Issues</span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black tracking-tight text-foreground tabular-nums">
            {metrics.resolvedGrievancesCount}
          </div>
          <p className="text-[11px] text-muted-foreground">Successfully redressed</p>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">Issued Books</span>
            <span className="p-1.5 rounded-lg bg-primary/10 text-primary">
              <BookOpen className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black tracking-tight text-foreground tabular-nums">
            {metrics.activeBookIssues}
          </div>
          <p className="text-[11px] text-muted-foreground">Active library loans</p>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">Overdue Loans</span>
            <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black tracking-tight text-foreground tabular-nums">
            {metrics.overdueBookIssues}
          </div>
          <p className="text-[11px] text-muted-foreground">Past scheduled due date</p>
        </div>
      </section>

      {/* Dual Column Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3.5">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                <LifeBuoy className="h-4 w-4 text-primary shrink-0" />
                <span>Recent Redressal Petitions</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Status updates from assigned faculty & wardens
              </p>
            </div>
            <Link
              href="/student/grievances"
              className="shrink-0 min-h-9 text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentTickets.length === 0 ? (
            <div className="p-8 border border-dashed border-border rounded-2xl text-center space-y-1.5">
              <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-500" />
              <p className="text-xs font-bold text-foreground">All caught up</p>
              <p className="text-[11px] text-muted-foreground">
                No active or previous grievances lodged.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTickets.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-2xl border border-border bg-background space-y-2.5 hover:border-primary/40 transition shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                        {t.ticketNumber}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          t.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            : t.status === "REJECTED"
                              ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                              : t.status === "IN_PROGRESS"
                                ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                                : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                        }`}
                      >
                        {t.status === "RESOLVED" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        <span>{t.status.replace("_", " ")}</span>
                      </span>
                    </div>
                    <span
                      className="text-[10px] font-mono text-muted-foreground"
                      suppressHydrationWarning
                    >
                      {new Date(t.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-xs text-foreground leading-relaxed line-clamp-2">
                    {t.description}
                  </p>

                  {t.adminRemarks && (
                    <div className="p-2.5 rounded-xl border border-border bg-muted/30 text-xs">
                      <span className="text-[9px] font-mono font-bold text-primary uppercase block mb-0.5">
                        Officer Directive
                      </span>
                      <p className="text-[11px] text-foreground font-medium">{t.adminRemarks}</p>
                    </div>
                  )}

                  <div className="pt-2 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span>
                      Routed To:{" "}
                      <strong className="text-foreground">
                        {t.assignedStaff?.fullName || "Administrative Desk"}
                      </strong>
                    </span>
                    <span className="font-mono">{t.urgency} Priority</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div>
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary shrink-0" />
                <span>Library Book Circulation</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Active loans and return deadlines
              </p>
            </div>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="p-8 border border-dashed border-border rounded-2xl text-center space-y-1.5">
              <BookOpen className="mx-auto h-6 w-6 text-muted-foreground/60" />
              <p className="text-xs font-bold text-foreground">No active loans</p>
              <p className="text-[11px] text-muted-foreground">
                No books are currently issued to your account.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTransactions.map((tx) => {
                const isOverdue = tx.status === "ISSUED" && new Date(tx.dueDate) < new Date();
                return (
                  <div
                    key={tx.id}
                    className="p-4 rounded-2xl border border-border bg-background space-y-2 hover:border-primary/40 transition shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-foreground break-words">
                          {tx.bookTitle}
                        </h4>
                        <span className="text-[10px] font-mono text-muted-foreground break-all">
                          ISBN: {tx.isbn}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase font-mono border ${
                          tx.status === "RETURNED"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            : isOverdue
                              ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                              : "bg-primary/10 text-primary border-primary/20"
                        }`}
                      >
                        {isOverdue ? "OVERDUE" : tx.status}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-border flex items-center justify-between text-[11px] font-mono">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> Due:
                      </span>
                      <span
                        className={
                          isOverdue ? "text-rose-500 font-bold" : "text-foreground font-medium"
                        }
                        suppressHydrationWarning
                      >
                        {new Date(tx.dueDate).toLocaleDateString()}
                      </span>
                    </div>

                    {tx.fineAmount > 0 && (
                      <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[10px] font-mono font-bold flex items-center gap-1.5">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>Fine Accrued: ₹{tx.fineAmount.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
