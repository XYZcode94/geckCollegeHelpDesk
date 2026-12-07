"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  IndianRupee,
  ReceiptText,
  AlertTriangle,
  LifeBuoy,
  RefreshCw,
  Loader2,
  ArrowUpRight,
} from "lucide-react";

interface AccountsOverview {
  metrics: {
    totalCollected: number;
    totalOutstandingDues: number;
    overdueRecordsCount: number;
    pendingScholarshipsCount: number;
    pendingFeeTickets: number;
  };
  recentTransactions: Array<{
    id: string;
    receiptNumber: string | null;
    feeType: string;
    paidAmount: number;
    dueAmount: number;
    status: string;
    updatedAt: string;
    student: { fullName: string; rollNo: string; department: string };
  }>;
}

export default function AccountsDashboardPage() {
  const [data, setData] = useState<AccountsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/accounts/overview");
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to load accounts overview:", err);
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
        Loading Accounts & Treasury Workspace...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Accounts workspace could not be loaded. Please ensure an active Accountant or Accounts Clerk assignment exists.
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5 sm:pb-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Accounts, Treasury & Student Billing
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              ACCOUNTS DIVISION
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Fee reconciliation, scholarship records, and student dues clearance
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
            <span className="text-xs font-semibold text-muted-foreground">Total Collections</span>
            <IndianRupee className="h-4 w-4 text-emerald-600 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold">₹{data.metrics.totalCollected.toLocaleString()}</div>
          <p className="text-[11px] text-muted-foreground">Reconciled fees & fines</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Outstanding Dues</span>
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold">₹{data.metrics.totalOutstandingDues.toLocaleString()}</div>
          <p className="text-[11px] text-muted-foreground">Unpaid semester & hostel balances</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Overdue Accounts</span>
            <ReceiptText className="h-4 w-4 text-rose-600 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold">{data.metrics.overdueRecordsCount}</div>
          <p className="text-[11px] text-muted-foreground">Past scheduled cutoff dates</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Fee Grievances</span>
            <LifeBuoy className="h-4 w-4 text-indigo-600 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold">{data.metrics.pendingFeeTickets}</div>
          <p className="text-[11px] text-muted-foreground">Pending payment queries</p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/staff/accounts/dues"
          className="p-4 sm:p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between gap-3 group"
        >
          <div className="min-w-0">
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Fee Records & Dues Clearance</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Collect fees, generate receipts, and inspect ledgers</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition shrink-0" />
        </Link>

        <Link
          href="/staff/accounts/complaints"
          className="p-4 sm:p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between gap-3 group"
        >
          <div className="min-w-0">
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Fee Complaints & Refund Inquiries</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Address double deductions and payment confirmations</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition shrink-0" />
        </Link>
      </div>

      {/* Recent Transactions */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold">Recent Billing Activity & Collections</h2>
          <Link href="/staff/accounts/dues" className="text-xs font-semibold text-indigo-600 hover:underline py-1">
            View All Ledgers
          </Link>
        </div>

        {data.recentTransactions.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
            No recent billing records found.
          </div>
        ) : (
          <>
            {/* Mobile Transaction Cards */}
            <div className="md:hidden space-y-3">
              {data.recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-3.5 rounded-xl border border-border bg-background space-y-2.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-foreground block">
                        {tx.receiptNumber || "PENDING"}
                      </span>
                      <span className="font-semibold text-foreground break-words">
                        {tx.student.fullName}{" "}
                        <span className="text-muted-foreground font-mono text-[10px]">({tx.student.rollNo})</span>
                      </span>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        tx.status === "PAID"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : tx.status === "PARTIAL"
                          ? "bg-blue-500/10 text-blue-600"
                          : "bg-amber-500/10 text-amber-600"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/60 font-mono">
                    <div>
                      <span className="text-[10px] text-muted-foreground block uppercase">Type</span>
                      <span className="font-sans font-semibold text-foreground">{tx.feeType}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground block uppercase">Paid</span>
                      <span className="font-semibold text-emerald-600">₹{tx.paidAmount.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground block uppercase">Due</span>
                      <span className="text-muted-foreground">₹{tx.dueAmount.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="text-[11px] text-muted-foreground pt-1">
                    Updated: {new Date(tx.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[660px] text-left text-xs">
              <thead className="border-b border-border text-muted-foreground bg-muted/20">
                <tr>
                  <th className="p-3">Receipt / ID</th>
                  <th className="p-3">Student</th>
                  <th className="p-3">Fee Type</th>
                  <th className="p-3">Paid Amount</th>
                  <th className="p-3">Remaining Due</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-muted/30 transition">
                    <td className="p-3 font-mono font-bold text-foreground">
                      {tx.receiptNumber || "PENDING"}
                    </td>
                    <td className="p-3 font-semibold text-foreground">
                      {tx.student.fullName}{" "}
                      <span className="text-muted-foreground font-mono text-[10px]">({tx.student.rollNo})</span>
                    </td>
                    <td className="p-3">{tx.feeType}</td>
                    <td className="p-3 font-semibold text-emerald-600">₹{tx.paidAmount.toLocaleString()}</td>
                    <td className="p-3 text-muted-foreground">₹{tx.dueAmount.toLocaleString()}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          tx.status === "PAID"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : tx.status === "PARTIAL"
                            ? "bg-blue-500/10 text-blue-600"
                            : "bg-amber-500/10 text-amber-600"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="p-3 text-muted-foreground whitespace-nowrap">
                      {new Date(tx.updatedAt).toLocaleDateString()}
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