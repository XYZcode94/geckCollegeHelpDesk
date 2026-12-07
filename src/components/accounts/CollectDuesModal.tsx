"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import { PrintableReceiptCard } from "@/components/accounts/PrintableReceiptCard";
import {
  CreditCard,
  X,
  AlertCircle,
  IndianRupee,
  Receipt,
  FileCheck,
  CheckCircle2,
} from "lucide-react";
import type { FeeRecordItem, PaymentReceipt } from "@/types/accounts";

interface Props {
  record: FeeRecordItem;
  onSuccess: (updatedRecord: FeeRecordItem) => void;
  onClose: () => void;
}

const PAYMENT_MODES = [
  "CASH_COUNTER",
  "UPI_GATEWAY",
  "POS_SWIPE",
  "NET_BANKING_CHALLAN",
  "DEMAND_DRAFT",
];

export function CollectDuesModal({ record, onSuccess, onClose }: Props) {
  const [amount, setAmount] = useState<string>(record.dueAmount.toString());
  const [paymentMode, setPaymentMode] = useState<string>("CASH_COUNTER");
  const [remarks, setRemarks] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);

  const numericAmount = parseFloat(amount) || 0;
  const isExceedingDue = numericAmount > record.dueAmount;
  const isInvalidAmount = numericAmount <= 0 || isNaN(numericAmount);
  const remainingAfterPayment = Math.max(0, record.dueAmount - numericAmount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Boundary & Overpayment Guards
    if (isInvalidAmount) {
      setError("Please enter a valid numeric payment amount greater than zero.");
      return;
    }

    if (isExceedingDue) {
      setError(
        `Overpayment blocked: The maximum outstanding due for this head is ₹${record.dueAmount.toFixed(
          2
        )}.`
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetcher<{
        success: boolean;
        message: string;
        data: FeeRecordItem;
      }>("/api/staff/accounts/dues", {
        method: "PATCH",
        body: JSON.stringify({
          recordId: record.id,
          paymentAmount: numericAmount,
          paymentMode,
          remarks: remarks.trim() || undefined,
        }),
      });

      // 2. Build local state receipt from confirmed response
      const generatedReceipt: PaymentReceipt = {
        receiptNumber:
          res.data.receiptNumber || `REC-${new Date().getFullYear()}-OFFLINE`,
        recordId: res.data.id,
        studentName: record.student.fullName,
        rollNo: record.student.rollNo,
        department: record.student.department,
        feeType: res.data.feeType,
        semester: res.data.semester,
        academicYear: res.data.academicYear,
        amountPaidNow: numericAmount,
        remainingDue: res.data.dueAmount,
        totalBilled: res.data.totalAmount,
        totalCumulativePaid: res.data.paidAmount,
        paymentMode: res.data.paymentMode || paymentMode,
        paymentDate: res.data.paymentDate || new Date().toISOString(),
        remarks: res.data.remarks || undefined,
      };

      setReceipt(generatedReceipt);
      onSuccess(res.data);
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to commit financial transaction. Please verify database connectivity."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-lg max-h-[90dvh] flex flex-col rounded-2xl shadow-xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Receipt className="h-5 w-5 text-amber-600 shrink-0" />
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
              {receipt ? "Transaction Acknowledgment" : "Cashier Dues Collection"}
            </h3>
          </div>
          {!receipt && (
            <button
              type="button"
              aria-label="Close modal"
              onClick={onClose}
              className="h-10 w-10 sm:h-8 sm:w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {receipt ? (
          <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain">
            <PrintableReceiptCard receipt={receipt} onDone={onClose} />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            {/* Target Bill Head Banner */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">
                  {record.feeType.replace("_", " ")} FEE
                </span>
                <p className="text-sm font-bold text-slate-900 break-words">
                  {record.student.fullName} ({record.student.rollNo})
                </p>
                <p className="text-xs text-slate-500">
                  {record.student.department} · Sem {record.semester} ({record.academicYear})
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                  Current Due
                </span>
                <span className="text-lg font-mono font-black text-rose-600">
                  ₹{record.dueAmount.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Amount Input with Boundary Indicator */}
            <div>
              <div className="flex flex-wrap justify-between items-center gap-2 mb-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Collecting Amount (₹)
                </label>
                <button
                  type="button"
                  onClick={() => setAmount(record.dueAmount.toString())}
                  className="text-[11px] font-bold text-amber-600 hover:text-amber-700 cursor-pointer py-0.5"
                >
                  Full Settlement (₹{record.dueAmount.toFixed(2)})
                </button>
              </div>

              <div className="relative">
                <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  max={record.dueAmount}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`w-full h-11 pl-10 pr-4 rounded-xl border font-mono text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 transition ${
                    isExceedingDue
                      ? "border-rose-400 focus:ring-rose-200 bg-rose-50/30"
                      : "border-slate-300 focus:ring-amber-200 focus:border-amber-600 bg-white"
                  }`}
                />
              </div>

              {/* Real-Time Settlement Preview */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium px-1">
                <span className="text-slate-500">
                  Projected Remaining Due:{" "}
                  <strong
                    className={
                      remainingAfterPayment === 0
                        ? "text-emerald-600"
                        : "text-slate-800"
                    }
                  >
                    ₹{remainingAfterPayment.toFixed(2)}
                  </strong>
                </span>
                <span
                  className={`font-bold uppercase tracking-wider ${
                    remainingAfterPayment === 0
                      ? "text-emerald-600"
                      : "text-amber-600"
                  }`}
                >
                  {remainingAfterPayment === 0 ? "Full Payment" : "Partial Installment"}
                </span>
              </div>
            </div>

            {/* Mode of Payment Dropdown */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Payment Collection Mode
              </label>
              <div className="relative">
                <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-600"
                >
                  {PAYMENT_MODES.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Remarks / Challan / Reference Notes */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Counter Remarks / Bank Reference
              </label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g. Counter Challan #9942 or UPI Ref 402910..."
                className="w-full h-11 sm:h-10 px-3.5 rounded-xl border border-slate-300 text-base sm:text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-600"
              />
            </div>

            {/* Modal Controls */}
            <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="h-11 sm:h-10 px-4 py-2 rounded-xl border border-slate-200 sm:border-transparent text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || isExceedingDue || isInvalidAmount}
                className="inline-flex items-center justify-center gap-2 h-11 sm:h-10 px-5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold transition shadow-xs cursor-pointer"
              >
                {loading ? (
                  "Processing Transaction..."
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Post Payment & Generate Receipt</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}