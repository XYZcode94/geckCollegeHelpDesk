"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  BookmarkCheck,
  AlertTriangle,
  LifeBuoy,
  Loader2,
  RefreshCw,
  ArrowUpRight,
  Library,
} from "lucide-react";

interface OverviewData {
  metrics: {
    totalTitles: number;
    activeIssues: number;
    overdueIssues: number;
    pendingTicketsCount: number;
  };
  recentTransactions: Array<{
    id: string;
    book: { title: string; isbn: string };
    student: { fullName: string; rollNo: string };
    issuedDate: string;
    dueDate: string;
    status: string;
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

export default function LibrarianDashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/librarian/overview");
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to load library overview:", err);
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
        Loading library operations center...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Library overview could not be loaded. Please ensure an active Librarian appointment exists.
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 pb-16">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <div className="flex items-center gap-1.5 text-primary text-[10px] font-mono uppercase tracking-widest font-extrabold">
                <Library className="h-3.5 w-3.5 shrink-0" />
                <span>Central Library Directorate</span>
              </div>
              <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-extrabold uppercase tracking-wider bg-accent text-accent-foreground border border-primary/25">
                LIBRARIAN
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Central Library Information Center
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Book catalog, student circulation tracking, overdue registers, and procurement requests
            </p>
          </div>

          <button
            type="button"
            onClick={fetchOverview}
            className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-muted/60 text-xs font-bold text-foreground hover:bg-muted transition cursor-pointer shadow-xs shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5 text-primary" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Catalog Titles</span>
            <BookOpen className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{data.metrics.totalTitles}</div>
          <p className="text-[11px] text-muted-foreground">Registered books & volumes</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Active Issues</span>
            <BookmarkCheck className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{data.metrics.activeIssues}</div>
          <p className="text-[11px] text-muted-foreground">Books on active student loan</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Overdue Books</span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{data.metrics.overdueIssues}</div>
          <p className="text-[11px] text-muted-foreground">Past scheduled return deadline</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Pending Inquiries</span>
            <LifeBuoy className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{data.metrics.pendingTicketsCount}</div>
          <p className="text-[11px] text-muted-foreground">Student requisition petitions</p>
        </div>
      </div>

      {/* Quick Action Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/staff/librarian/books"
          className="p-5 rounded-2xl border border-border bg-card hover:border-primary/40 transition flex items-center justify-between group shadow-xs"
        >
          <div>
            <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition">
              Book Inventory & Copy Allotment
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Register accessions, inspect volume stock, and issue copies</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition" />
        </Link>

        <Link
          href="/staff/librarian/complaints"
          className="p-5 rounded-2xl border border-border bg-card hover:border-primary/40 transition flex items-center justify-between group shadow-xs"
        >
          <div>
            <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition">
              Library Inquiries & Help Desk
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Resolve overdue clearance disputes and title procurements</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition" />
        </Link>
      </div>

      {/* Recent Circulation Activity */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-foreground">Active Loan & Circulation Ledger</h2>
            <p className="text-xs text-muted-foreground">Latest volumes checked out to enrolled students</p>
          </div>
          <Link
            href="/staff/librarian/books"
            className="text-xs font-bold text-primary hover:underline self-start sm:self-auto py-1"
          >
            Manage Catalog →
          </Link>
        </div>

        {data.recentTransactions.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-2xl text-center text-xs text-muted-foreground">
            No active book transactions recorded yet.
          </div>
        ) : (
          <>
            {/* Mobile Circulation Cards */}
            <div className="md:hidden space-y-3">
              {data.recentTransactions.map((tx) => (
                <div key={tx.id} className="rounded-xl border border-border bg-background p-4 space-y-2 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="font-semibold text-foreground break-words flex-1">{tx.book.title}</p>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider shrink-0 ${
                        tx.status === "RETURNED"
                          ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                          : "bg-primary/10 text-primary border border-primary/20"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-muted-foreground">ISBN: {tx.book.isbn}</p>
                  <p className="font-medium text-foreground">
                    {tx.student.fullName}{" "}
                    <span className="font-mono text-muted-foreground text-[10px]">({tx.student.rollNo})</span>
                  </p>
                  <div className="flex flex-wrap justify-between gap-2 pt-1 text-[11px] font-mono text-muted-foreground" suppressHydrationWarning>
                    <span>Issued: {new Date(tx.issuedDate).toLocaleDateString()}</span>
                    <span>Due: {new Date(tx.dueDate).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Circulation Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs border-collapse">
              <thead className="border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground bg-muted/30">
                <tr>
                  <th className="py-3 px-4">Book Title</th>
                  <th className="py-3 px-4">ISBN</th>
                  <th className="py-3 px-4">Issued To</th>
                  <th className="py-3 px-4">Issued Date</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Loan Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-muted/30 transition">
                    <td className="py-3 px-4 font-semibold text-foreground">{tx.book.title}</td>
                    <td className="py-3 px-4 font-mono text-muted-foreground">{tx.book.isbn}</td>
                    <td className="py-3 px-4 font-medium text-foreground">
                      {tx.student.fullName}{" "}
                      <span className="font-mono text-muted-foreground text-[10px]">({tx.student.rollNo})</span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground font-mono text-[11px]" suppressHydrationWarning>
                      {new Date(tx.issuedDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground font-mono text-[11px]" suppressHydrationWarning>
                      {new Date(tx.dueDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          tx.status === "RETURNED"
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            : "bg-primary/10 text-primary border border-primary/20"
                        }`}
                      >
                        {tx.status}
                      </span>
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