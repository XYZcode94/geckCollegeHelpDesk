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
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2">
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
            <span className="text-xs font-semibold text-muted-foreground">Total Collections</span>
            <IndianRupee className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold">₹{data.metrics.totalCollected.toLocaleString()}</div>
          <p className="text-[11px] text-muted-foreground">Reconciled fees & fines</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Outstanding Dues</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold">₹{data.metrics.totalOutstandingDues.toLocaleString()}</div>
          <p className="text-[11px] text-muted-foreground">Unpaid semester & hostel balances</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Overdue Accounts</span>
            <ReceiptText className="h-4 w-4 text-rose-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.overdueRecordsCount}</div>
          <p className="text-[11px] text-muted-foreground">Past scheduled cutoff dates</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Fee Grievances</span>
            <LifeBuoy className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.pendingFeeTickets}</div>
          <p className="text-[11px] text-muted-foreground">Pending payment queries</p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/staff/accounts/dues"
          className="p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between group"
        >
          <div>
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Fee Records & Dues Clearance</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Collect fees, generate receipts, and inspect ledgers</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition" />
        </Link>

        <Link
          href="/staff/accounts/complaints"
          className="p-5 rounded-2xl border border-border bg-card hover:bg-muted/40 transition flex items-center justify-between group"
        >
          <div>
            <h3 className="text-sm font-bold group-hover:text-indigo-600 transition">Fee Complaints & Refund Inquiries</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Address double deductions and payment confirmations</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition" />
        </Link>
      </div>

      {/* Recent Transactions */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Recent Billing Activity & Collections</h2>
          <Link href="/staff/accounts/dues" className="text-xs font-semibold text-indigo-600 hover:underline">
            View All Ledgers
          </Link>
        </div>

        {data.recentTransactions.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
            No recent billing records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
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
        )}
      </div>
    </div>
  );
}