"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import BackToHome from "@/components/navigation/BackToHome";
import {
  User,
  BookOpen,
  LifeBuoy,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ChevronRight,
  PlusCircle,
  RefreshCw,
  Loader2,
  Calendar,
  AlertCircle,
  ExternalLink,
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
      <div className="p-8 text-center text-xs text-muted-foreground">
        Student portal record could not be loaded. Please re-authenticate.
      </div>
    );
  }

  const { student, metrics, recentTickets, recentTransactions } = data;

  return (
    <div className="min-h-screen bg-background text-foreground py-6 sm:py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6 pb-20">
      <BackToHome currentPage="Dashboard" className="mb-0" />
      {/* Top Banner & Profile Header */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-xs">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6">
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-2xl overflow-hidden bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              {student.profileImage ? (
                <img
                  src={student.profileImage}
                  alt={student.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-6 w-6 sm:h-8 sm:w-8" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground break-words">{student.fullName}</h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  {student.status}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-primary/10 text-primary border border-primary/20">
                  SEM {student.currentSemester}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1 font-medium break-words">
                {student.department} • <strong className="font-mono text-foreground">{student.rollNo}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/student/profile"
              className="flex-1 sm:flex-initial min-h-11 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-border bg-muted/40 hover:bg-muted text-xs font-semibold text-foreground transition cursor-pointer"
            >
              <span>Full Profile</span>
              <ExternalLink className="h-3 w-3" />
            </Link>

            <Link
              href="/student/grievances/new"
              className="flex-1 sm:flex-initial min-h-11 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:opacity-90 transition cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              <span>File Petition</span>
            </Link>

            <button
              type="button"
              onClick={fetchOverview}
              className="h-11 w-11 flex items-center justify-center rounded-xl border border-border bg-muted/60 hover:bg-muted text-foreground transition cursor-pointer shrink-0"
              title="Refresh Dashboard"
              aria-label="Refresh Dashboard"
            >
              <RefreshCw className="h-4 w-4 text-primary" />
            </button>
          </div>
        </div>

        {/* Residential & Contact Bar */}
        <div className="mt-6 pt-4 border-t border-border grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div>
            <span className="text-[10px] text-muted-foreground uppercase block">Residence Status</span>
            <span className="font-bold text-foreground">{student.residenceType}</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase block">Hostel Block</span>
            <span className="font-bold text-primary">{student.hostelName || "Day Scholar"}</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase block">Room Allotment</span>
            <span className="font-bold text-foreground">{student.roomNumber ? `Room ${student.roomNumber}` : "N/A"}</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase block">Institutional Email</span>
            <span className="font-medium text-muted-foreground truncate block">{student.email}</span>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Active Petitions</span>
            <LifeBuoy className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{metrics.activeGrievancesCount}</div>
          <p className="text-[11px] text-muted-foreground">Pending desk investigation</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Resolved Issues</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{metrics.resolvedGrievancesCount}</div>
          <p className="text-[11px] text-muted-foreground">Successfully redressed</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Issued Books</span>
            <BookOpen className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{metrics.activeBookIssues}</div>
          <p className="text-[11px] text-muted-foreground">Library loans on record</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Overdue Warnings</span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{metrics.overdueBookIssues}</div>
          <p className="text-[11px] text-muted-foreground">Returns past scheduled deadline</p>
        </div>
      </div>

      {/* Dual Column Operations: Grievance Status & Library Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): Recent Grievance Submissions */}
        <div className="lg:col-span-7 rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                <LifeBuoy className="h-4 w-4 text-primary shrink-0" />
                <span>Recent Redressal Petitions</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">Status updates from your designated faculty and wardens</p>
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
            <div className="p-6 sm:p-8 border border-dashed border-border rounded-2xl text-center text-xs text-muted-foreground">
              No active or previous grievances lodged.
            </div>
          ) : (
            <div className="space-y-3">
              {recentTickets.map((t) => (
                <div
                  key={t.id}
                  className="p-3.5 sm:p-4 rounded-2xl border border-border bg-background space-y-2.5 hover:border-primary/40 transition shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary">{t.ticketNumber}</span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          t.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            : t.status === "REJECTED"
                            ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                            : t.status === "IN_PROGRESS"
                            ? "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                            : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                        }`}
                      >
                        {t.status === "RESOLVED" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        <span>{t.status.replace("_", " ")}</span>
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground px-2 py-0.5 rounded bg-muted">
                        {t.category}
                      </span>
                    </div>

                    <span className="text-[10px] font-mono text-muted-foreground" suppressHydrationWarning>
                      {new Date(t.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-xs text-foreground leading-relaxed line-clamp-2">{t.description}</p>

                  {t.adminRemarks && (
                    <div className="p-2.5 rounded-xl border border-border bg-muted/30 text-xs">
                      <span className="text-[9px] font-mono font-bold text-primary uppercase block mb-0.5">
                        Officer Directive / Note
                      </span>
                      <p className="text-[11px] text-foreground font-medium">{t.adminRemarks}</p>
                    </div>
                  )}

                  <div className="pt-2 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span>
                      Routed To: <strong className="text-foreground">{t.assignedStaff?.fullName || "Administrative Desk"}</strong>
                    </span>
                    <span className="font-mono">{t.urgency} Priority</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column (5 cols): Central Library Book Circulation */}
        <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary shrink-0" />
                <span>Library Book Circulation</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">Active loans and scheduled return deadlines</p>
            </div>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="p-6 sm:p-8 border border-dashed border-border rounded-2xl text-center text-xs text-muted-foreground">
              No books currently on loan.
            </div>
          ) : (
            <div className="space-y-3">
              {recentTransactions.map((tx) => {
                const isOverdue = tx.status === "ISSUED" && new Date(tx.dueDate) < new Date();
                return (
                  <div
                    key={tx.id}
                    className="p-3.5 sm:p-4 rounded-2xl border border-border bg-background space-y-2 hover:border-primary/40 transition shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-foreground break-words">{tx.bookTitle}</h4>
                        <span className="text-[10px] font-mono text-muted-foreground break-all">ISBN: {tx.isbn}</span>
                      </div>
                      <span
                        className={`shrink-0 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase font-mono ${
                          tx.status === "RETURNED"
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            : isOverdue
                            ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                            : "bg-primary/10 text-primary border border-primary/20"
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
                        className={isOverdue ? "text-rose-500 font-bold" : "text-foreground font-medium"}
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