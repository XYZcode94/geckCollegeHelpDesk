"use client";

import React, { useState } from "react";
import { LibraryLoanCard } from "@/components/student/LibraryLoanCard";
import { PrintableReceiptCard } from "@/components/accounts/PrintableReceiptCard";
import {
  CreditCard,
  BookOpen,
  Receipt,
  Download,
  Printer,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  IndianRupee,
  ShieldCheck,
} from "lucide-react";
import type {
  StudentPortalFinancials,
  StudentFeeLedgerItem,
} from "@/types/student-portal";
import type { PaymentReceipt } from "@/types/accounts";

interface Props {
  initialData: StudentPortalFinancials;
}

export function StudentDuesAndLoansView({ initialData }: Props) {
  const { student, feeRecords, activeLoans } = initialData;
  const [activeTab, setActiveTab] = useState<"dues" | "loans">("dues");
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentReceipt | null>(null);

  const totalOutstanding = feeRecords.reduce((acc, r) => acc + r.dueAmount, 0);
  const totalPaid = feeRecords.reduce((acc, r) => acc + r.paidAmount, 0);

  const activeLoanCount = activeLoans.filter((l) => l.status === "ISSUED").length;
  const overdueLoanCount = activeLoans.filter((l) => {
    return l.status === "ISSUED" && new Date(l.dueDate) < new Date();
  }).length;

  const handleOpenReceipt = (item: StudentFeeLedgerItem) => {
    if (!item.paidAmount || item.paidAmount <= 0) return;

    const receipt: PaymentReceipt = {
      receiptNumber: item.receiptNumber || `VCHR-${item.id.slice(-6).toUpperCase()}`,
      recordId: item.id,
      studentName: student.fullName,
      rollNo: student.rollNo,
      department: student.department,
      feeType: item.feeType,
      semester: item.semester,
      academicYear: item.academicYear,
      amountPaidNow: item.paidAmount,
      remainingDue: item.dueAmount,
      totalBilled: item.totalAmount,
      totalCumulativePaid: item.paidAmount,
      paymentMode: item.paymentMode || "INSTITUTIONAL_COUNTER",
      paymentDate: item.paymentDate || new Date().toISOString(),
      remarks: item.remarks || undefined,
    };

    setSelectedReceipt(receipt);
  };

  return (
    <div className="space-y-8">
      {/* Student Identification Banner */}
      <div className="p-4 sm:p-6 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="min-w-0">
          <span className="text-[10px] font-mono tracking-widest text-indigo-400 uppercase font-bold">
            Student Identity Record
          </span>
          <h2 className="text-lg sm:text-xl font-black tracking-tight break-words">{student.fullName}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-300 font-mono">
            <span>Roll: {student.rollNo}</span>
            <span>·</span>
            <span>Reg: {student.regNo}</span>
            <span>·</span>
            <span>{student.department} (Sem {student.currentSemester})</span>
          </div>
        </div>

        <div className="flex items-center gap-2 p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/60 text-xs shrink-0">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
          <span className="text-slate-300 font-medium">Verified Active Enrollment</span>
        </div>
      </div>

      {/* Financial & Library KPI Matrix */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0">
              <IndianRupee className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Outstanding Balance
              </span>
              <p className="text-xl sm:text-2xl font-black text-rose-600">
                ₹{totalOutstanding.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Total Fees Cleared
              </span>
              <p className="text-xl sm:text-2xl font-black text-emerald-600">
                ₹{totalPaid.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Books Checked Out
              </span>
              <p className="text-xl sm:text-2xl font-black text-slate-900">{activeLoanCount}</p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 shrink-0">
              <Clock className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Overdue Library Items
              </span>
              <p
                className={`text-xl sm:text-2xl font-black ${
                  overdueLoanCount > 0 ? "text-amber-600" : "text-slate-900"
                }`}
              >
                {overdueLoanCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 pb-3">
        <div className="flex flex-wrap sm:flex-nowrap w-full sm:w-auto bg-slate-100 p-1 rounded-xl text-xs font-bold gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("dues")}
            className={`flex-1 sm:flex-initial min-h-11 sm:min-h-9 px-3 sm:px-4 py-2 rounded-lg transition cursor-pointer ${
              activeTab === "dues"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Academic Fee Ledger ({feeRecords.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("loans")}
            className={`flex-1 sm:flex-initial min-h-11 sm:min-h-9 px-3 sm:px-4 py-2 rounded-lg transition cursor-pointer ${
              activeTab === "loans"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Library Loans & Status ({activeLoans.length})
          </button>
        </div>
      </div>

      {/* Dues & Payment Receipts Tab */}
      {activeTab === "dues" && (
        <div className="space-y-4">
          {/* Mobile Stacked Fee Cards */}
          <div className="md:hidden space-y-3">
            {feeRecords.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-400 shadow-xs">
                No financial records found on file.
              </div>
            ) : (
              feeRecords.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900">{item.feeType.replace("_", " ")} FEE</p>
                      <p className="font-mono text-[11px] text-slate-500 mt-0.5">
                        Sem {item.semester} ({item.academicYear})
                      </p>
                    </div>
                    <span
                      className={`shrink-0 inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                        item.status === "PAID"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : item.status === "PARTIAL"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 font-mono">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Assessed</span>
                      <span className="font-semibold text-slate-800">₹{item.totalAmount.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Paid</span>
                      <span className="font-semibold text-emerald-600">₹{item.paidAmount.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Due</span>
                      <span className={item.dueAmount > 0 ? "text-rose-600 font-black" : "text-slate-400 font-bold"}>
                        ₹{item.dueAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex justify-end">
                    {item.paidAmount > 0 ? (
                      <button
                        type="button"
                        onClick={() => handleOpenReceipt(item)}
                        className="w-full min-h-11 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs transition shadow-2xs cursor-pointer"
                      >
                        <Receipt className="h-3.5 w-3.5 text-amber-600" />
                        <span>View Voucher</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic py-1">
                        Payment Pending
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Ledger Table */}
          <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left border-collapse text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-3.5 px-4">Fee Head</th>
                    <th className="py-3.5 px-4">Semester</th>
                    <th className="py-3.5 px-4">Total Assessed</th>
                    <th className="py-3.5 px-4">Paid to Date</th>
                    <th className="py-3.5 px-4">Outstanding Due</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Receipt Voucher</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {feeRecords.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        No financial records found on file.
                      </td>
                    </tr>
                  ) : (
                    feeRecords.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {item.feeType.replace("_", " ")} FEE
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">
                          Sem {item.semester} ({item.academicYear})
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">
                          ₹{item.totalAmount.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-emerald-600">
                          ₹{item.paidAmount.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                          <span
                            className={
                              item.dueAmount > 0 ? "text-rose-600 font-black" : "text-slate-400"
                            }
                          >
                            ₹{item.dueAmount.toFixed(2)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                              item.status === "PAID"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : item.status === "PARTIAL"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {item.paidAmount > 0 ? (
                            <button
                              type="button"
                              onClick={() => handleOpenReceipt(item)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-[11px] transition shadow-2xs cursor-pointer"
                            >
                              <Receipt className="h-3.5 w-3.5 text-amber-600" />
                              <span>View Voucher</span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">
                              Payment Pending
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Library Loans Tab */}
      {activeTab === "loans" && (
        <div className="space-y-4">
          {activeLoans.length === 0 ? (
            <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl">
              <BookOpen className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-800">No active book loans on record</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Visit the central library circulation desk with your student ID to borrow books.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeLoans.map((loan) => (
                <LibraryLoanCard key={loan.id} loan={loan} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal View for Printable Payment Receipt */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 w-full max-w-xl rounded-2xl shadow-xl overflow-hidden max-h-[90dvh] flex flex-col">
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-amber-600" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Institutional Fee Receipt
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelectedReceipt(null)}
                className="h-10 w-10 sm:h-8 sm:w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain">
              <PrintableReceiptCard
                receipt={selectedReceipt}
                onDone={() => setSelectedReceipt(null)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}