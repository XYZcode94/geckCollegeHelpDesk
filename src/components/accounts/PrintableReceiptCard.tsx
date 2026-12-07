"use client";

import React from "react";
import { Printer, CheckCircle2, Download } from "lucide-react";
import type { PaymentReceipt } from "@/types/accounts";

interface Props {
  receipt: PaymentReceipt;
  onDone: () => void;
}

export function PrintableReceiptCard({ receipt, onDone }: Props) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="p-4 sm:p-6 bg-white border border-slate-200 rounded-2xl shadow-xs print:border-none print:shadow-none print:p-0">
        {/* Receipt Header */}
        <div className="border-b border-slate-200 pb-4 text-center">
          <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-amber-600">
            Official Acknowledgment Voucher
          </span>
          <h2 className="text-xl font-black text-slate-900 mt-1">
            GOVERNMENT ENGINEERING COLLEGE
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Accounts & Finance Branch · Cash Counter Receipt
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <span className="text-slate-500 font-mono">
              Voucher:{" "}
              <strong className="text-slate-900">{receipt.receiptNumber}</strong>
            </span>
            <span className="text-slate-500 font-mono">
              Date:{" "}
              <strong className="text-slate-900">
                {new Date(receipt.paymentDate).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </strong>
            </span>
          </div>
        </div>

        {/* Student Data Grid */}
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4 py-4 border-b border-slate-100 text-xs">
          <div className="min-w-0">
            <span className="text-slate-400 font-medium block">Student Name</span>
            <p className="font-bold text-slate-900 break-words">{receipt.studentName}</p>
          </div>
          <div className="min-w-0">
            <span className="text-slate-400 font-medium block">Roll Number</span>
            <p className="font-mono font-bold text-slate-900 break-all">{receipt.rollNo}</p>
          </div>
          <div className="min-w-0">
            <span className="text-slate-400 font-medium block">Department / Sem</span>
            <p className="font-semibold text-slate-800 break-words">
              {receipt.department} · Sem {receipt.semester}
            </p>
          </div>
          <div className="min-w-0">
            <span className="text-slate-400 font-medium block">Fee Head</span>
            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
              {receipt.feeType.replace("_", " ")}
            </span>
          </div>
        </div>

        {/* Financial Breakdown Table */}
        <div className="py-4 space-y-2 border-b border-slate-100 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Total Billable Assessment</span>
            <span className="font-mono">₹{receipt.totalBilled.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Payment Mode</span>
            <span className="font-bold text-slate-800">{receipt.paymentMode}</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-emerald-700 bg-emerald-50/70 p-2.5 rounded-lg border border-emerald-100">
            <span>Amount Received Now</span>
            <span className="font-mono">₹{receipt.amountPaidNow.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Total Cumulative Paid to Date</span>
            <span className="font-mono">₹{receipt.totalCumulativePaid.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-slate-900 pt-1">
            <span>Outstanding Balance Due</span>
            <span
              className={`font-mono ${
                receipt.remainingDue === 0 ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {receipt.remainingDue === 0
                ? "₹0.00 (SETTLED)"
                : `₹${receipt.remainingDue.toFixed(2)}`}
            </span>
          </div>
        </div>

        {/* Footer & Signature Stamp */}
        <div className="pt-4 flex flex-wrap items-end justify-between gap-4 text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5 text-emerald-600 font-semibold">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Authenticated System Counter Stamp</span>
          </div>
          <div className="text-right ml-auto">
            <div className="w-28 border-b border-slate-300 pb-1 mb-1 font-mono text-[10px] text-slate-600">
              Cashier / Clerk
            </div>
            <span>Authorized Signature</span>
          </div>
        </div>
      </div>

      {/* Action Controls (Hidden on Print) */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 print:hidden">
        <button
          type="button"
          onClick={handlePrint}
          className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          <span>Print Voucher</span>
        </button>
        <button
          type="button"
          onClick={onDone}
          className="min-h-11 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer shadow-xs"
        >
          <span>Complete & Close</span>
        </button>
      </div>
    </div>
  );
}