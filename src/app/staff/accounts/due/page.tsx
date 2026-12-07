"use client";

import React, { useEffect, useState } from "react";
import {
  IndianRupee,
  Search,
  Filter,
  PlusCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface FeeRecord {
  id: string;
  receiptNumber: string | null;
  feeType: string;
  semester: number;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  dueDate: string;
  status: string;
  paymentMode: string | null;
  student: {
    fullName: string;
    rollNo: string;
    department: string;
    currentSemester: number;
  };
}

export default function AccountsDuesPage() {
  const [records, setRecords] = useState<FeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [activeRecord, setActiveRecord] = useState<FeeRecord | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMode, setPaymentMode] = useState("CASH_COUNTER");
  const [recording, setRecording] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    rollNo: "",
    feeType: "TUITION",
    semester: 1,
    totalAmount: 30000,
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  });

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/staff/accounts/dues?status=${statusFilter}&query=${encodeURIComponent(query)}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setRecords(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch fee dues:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [statusFilter]);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecord) return;
    setRecording(true);

    try {
      const res = await fetch("/api/staff/accounts/dues", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordId: activeRecord.id,
          paymentAmount,
          paymentMode,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        fetchRecords();
        setActiveRecord(null);
      }
    } catch (err) {
      console.error("Payment error:", err);
    } finally {
      setRecording(false);
    }
  };

  const handleCreateBill = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const res = await fetch("/api/staff/accounts/dues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        fetchRecords();
        setShowCreateModal(false);
        setCreateForm({
          rollNo: "",
          feeType: "TUITION",
          semester: 1,
          totalAmount: 30000,
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        });
      }
    } catch (err) {
      console.error("Create bill error:", err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5 sm:pb-6">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-foreground">Student Dues & Fee Ledgers</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Audit student dues, issue fee bills, and record counter / online payments
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex-1 sm:flex-initial min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Generate Bill</span>
          </button>

          <button
            onClick={fetchRecords}
            aria-label="Refresh records"
            className="h-11 w-11 sm:h-9 sm:w-9 flex items-center justify-center rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground cursor-pointer shrink-0"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchRecords()}
            placeholder="Search student, roll no, receipt..."
            className="w-full min-h-11 sm:min-h-9 pl-10 pr-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-initial min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="PARTIAL">Partial</option>
            <option value="PAID">Paid</option>
            <option value="OVERDUE">Overdue</option>
          </select>
        </div>
      </div>

      {/* Records List */}
      {loading ? (
        <div className="py-24 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Loading ledgers...
        </div>
      ) : records.length === 0 ? (
        <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
          No fee records found.
        </div>
      ) : (
        <>
          {/* Mobile Stacked Cards */}
          <div className="md:hidden space-y-3">
            {records.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-border bg-card p-4 shadow-sm space-y-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-foreground">{r.student.rollNo}</span>
                    <div className="font-semibold text-foreground break-words mt-0.5">{r.student.fullName}</div>
                    <div className="text-[11px] text-muted-foreground">{r.feeType}</div>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      r.status === "PAID"
                        ? "bg-emerald-500/10 text-emerald-600"
                        : r.status === "PARTIAL"
                        ? "bg-blue-500/10 text-blue-600"
                        : "bg-amber-500/10 text-amber-600"
                    }`}
                  >
                    {r.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/60 font-mono">
                  <div>
                    <span className="text-[10px] text-muted-foreground block uppercase">Total</span>
                    <span className="font-medium text-foreground">₹{r.totalAmount.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground block uppercase">Paid</span>
                    <span className="font-semibold text-emerald-600">₹{r.paidAmount.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground block uppercase">Due</span>
                    <span className="font-bold text-rose-600">₹{r.dueAmount.toLocaleString()}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-border/60 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted-foreground">
                    Due: {new Date(r.dueDate).toLocaleDateString()}
                  </span>
                  {r.dueAmount > 0 ? (
                    <button
                      onClick={() => {
                        setActiveRecord(r);
                        setPaymentAmount(r.dueAmount);
                      }}
                      className="min-h-10 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Collect
                    </button>
                  ) : (
                    <span className="text-[11px] text-emerald-600 font-semibold">Cleared</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Records Table */}
          <div className="hidden md:block rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-border text-muted-foreground bg-muted/20">
                <tr>
                  <th className="p-3.5">Roll No</th>
                  <th className="p-3.5">Student Name</th>
                  <th className="p-3.5">Type</th>
                  <th className="p-3.5">Total Amount</th>
                  <th className="p-3.5">Paid</th>
                  <th className="p-3.5">Due Balance</th>
                  <th className="p-3.5">Due Date</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30 transition">
                    <td className="p-3.5 font-mono font-bold text-foreground">{r.student.rollNo}</td>
                    <td className="p-3.5 font-semibold text-foreground">{r.student.fullName}</td>
                    <td className="p-3.5 text-muted-foreground">{r.feeType}</td>
                    <td className="p-3.5 font-medium">₹{r.totalAmount.toLocaleString()}</td>
                    <td className="p-3.5 text-emerald-600 font-semibold">₹{r.paidAmount.toLocaleString()}</td>
                    <td className="p-3.5 font-bold text-rose-600">₹{r.dueAmount.toLocaleString()}</td>
                    <td className="p-3.5 text-muted-foreground whitespace-nowrap">
                      {new Date(r.dueDate).toLocaleDateString()}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status === "PAID"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : r.status === "PARTIAL"
                            ? "bg-blue-500/10 text-blue-600"
                            : "bg-amber-500/10 text-amber-600"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      {r.dueAmount > 0 ? (
                        <button
                          onClick={() => {
                            setActiveRecord(r);
                            setPaymentAmount(r.dueAmount);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                        >
                          Collect
                        </button>
                      ) : (
                        <span className="text-[11px] text-emerald-600 font-semibold">Cleared</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        </>
      )}

      {/* Collect Payment Modal */}
      {activeRecord && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain space-y-4">
            <h3 className="text-sm font-bold">Record Payment: {activeRecord.student.fullName}</h3>
            <p className="text-xs text-muted-foreground">
              {activeRecord.feeType} • Total Due: ₹{activeRecord.dueAmount.toLocaleString()}
            </p>

            <form onSubmit={handleRecordPayment} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Amount to Pay (₹) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={activeRecord.dueAmount}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  className="w-full min-h-11 sm:min-h-9 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Payment Mode</label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="w-full min-h-11 sm:min-h-9 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600"
                >
                  <option value="CASH_COUNTER">Cash Counter</option>
                  <option value="POS_SWIPE">Debit / Credit Card (POS)</option>
                  <option value="UPI_SCAN">Counter UPI QR Scan</option>
                  <option value="DEMAND_DRAFT">Bank Demand Draft (DD)</option>
                  <option value="NEFT_RTGS">Bank Transfer (NEFT/RTGS)</option>
                </select>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setActiveRecord(null)}
                  className="min-h-11 sm:min-h-9 px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={recording}
                  className="min-h-11 sm:min-h-9 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {recording ? "Recording..." : "Confirm & Clear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Generate Bill Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain space-y-4">
            <h3 className="text-sm font-bold">Generate Student Fee Bill</h3>
            <form onSubmit={handleCreateBill} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Student Roll Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 23CSE041"
                  value={createForm.rollNo}
                  onChange={(e) => setCreateForm({ ...createForm, rollNo: e.target.value })}
                  className="w-full min-h-11 sm:min-h-9 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600 uppercase font-mono"
                />
              </div>

              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Fee Type</label>
                  <select
                    value={createForm.feeType}
                    onChange={(e) => setCreateForm({ ...createForm, feeType: e.target.value })}
                    className="w-full min-h-11 sm:min-h-9 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600"
                  >
                    <option value="TUITION">Tuition Fee</option>
                    <option value="HOSTEL">Hostel Fee</option>
                    <option value="MESS">Mess Fee</option>
                    <option value="EXAMINATION">Exam Fee</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={createForm.semester}
                    onChange={(e) => setCreateForm({ ...createForm, semester: Number(e.target.value) })}
                    className="w-full min-h-11 sm:min-h-9 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Amount (₹) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={createForm.totalAmount}
                  onChange={(e) => setCreateForm({ ...createForm, totalAmount: Number(e.target.value) })}
                  className="w-full min-h-11 sm:min-h-9 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Due Cutoff Date *</label>
                <input
                  type="date"
                  required
                  value={createForm.dueDate}
                  onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
                  className="w-full min-h-11 sm:min-h-9 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="min-h-11 sm:min-h-9 px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="min-h-11 sm:min-h-9 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {creating ? "Generating..." : "Generate Bill"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}