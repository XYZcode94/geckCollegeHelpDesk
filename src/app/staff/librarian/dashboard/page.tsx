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
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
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
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Central Library Information Center
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              LIBRARIAN
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Book Catalog, Student Circulation, and Library Help Desk Operations
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOverview}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-semibold hover:bg-muted transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Catalog Titles</span>
            <BookOpen className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.totalTitles}</div>
          <p className="text-[11px] text-muted-foreground">Registered books & volumes</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Active Issues</span>
            <BookmarkCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.activeIssues}</div>
          <p className="text-[11px] text-muted-foreground">Books with students</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Overdue Books</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.overdueIssues}</div>
          <p className="text-[11px] text-muted-foreground">Past scheduled return date</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Pending Inquiries</span>
            <LifeBuoy className="h-4 w-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.pendingTicketsCount}</div>
          <p className="text-[11px] text-muted-foreground">Student inquiries & requests</p>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/staff/librarian/books"
          className="p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between group"
        >
          <div>
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Book Catalog & Circulation</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Register new arrivals, issue & return books</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition" />
        </Link>

        <Link
          href="/staff/librarian/complaints"
          className="p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between group"
        >
          <div>
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Library Inquiries & Help Desk</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Address missing volumes & requests</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition" />
        </Link>
      </div>

      {/* Recent Circulation Activity */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold">Recent Book Circulation</h2>
            <p className="text-xs text-muted-foreground">Latest books checked out by students</p>
          </div>
          <Link
            href="/staff/librarian/books"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Manage Catalog
          </Link>
        </div>

        {data.recentTransactions.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
            No active book transactions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border text-muted-foreground bg-muted/20">
                <tr>
                  <th className="p-3">Book Title</th>
                  <th className="p-3">ISBN</th>
                  <th className="p-3">Issued To</th>
                  <th className="p-3">Issued Date</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-muted/30 transition">
                    <td className="p-3 font-semibold text-foreground">{tx.book.title}</td>
                    <td className="p-3 font-mono text-muted-foreground">{tx.book.isbn}</td>
                    <td className="p-3 font-medium">
                      {tx.student.fullName}{" "}
                      <span className="font-mono text-muted-foreground text-[10px]">({tx.student.rollNo})</span>
                    </td>
                    <td className="p-3 text-muted-foreground">{new Date(tx.issuedDate).toLocaleDateString()}</td>
                    <td className="p-3 text-muted-foreground">{new Date(tx.dueDate).toLocaleDateString()}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          tx.status === "RETURNED"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-indigo-500/10 text-indigo-600"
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
        )}
      </div>
    </div>
  );
}