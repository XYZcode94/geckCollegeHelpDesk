"use client";

import React from "react";
import { computeOverdueFine } from "@/lib/fineCalculator";
import { BookOpen, Calendar, Clock, AlertTriangle, CheckCircle2 } from "lucide-react";
import type { StudentActiveLoanItem } from "@/types/student-portal";

interface Props {
  loan: StudentActiveLoanItem;
}

export function LibraryLoanCard({ loan }: Props) {
  const fineInfo = computeOverdueFine(loan.dueDate, loan.returnDate);

  const due = new Date(loan.dueDate);
  const now = new Date();
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div
      className={`p-5 rounded-2xl border transition-all duration-200 bg-white ${
        fineInfo.isOverdue
          ? "border-rose-200 shadow-xs hover:border-rose-300"
          : diffDays <= 3
          ? "border-amber-200 shadow-xs hover:border-amber-300"
          : "border-slate-200 shadow-xs hover:border-slate-300"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[10px] font-mono font-bold tracking-wider text-indigo-600 uppercase">
            ISBN · {loan.book.isbn}
          </span>
          <h4 className="text-base font-bold text-slate-900 line-clamp-1">
            {loan.book.title}
          </h4>
          <p className="text-xs text-slate-500">By {loan.book.author}</p>
        </div>

        <span
          className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
            fineInfo.isOverdue
              ? "bg-rose-50 text-rose-700 border-rose-200"
              : diffDays <= 3
              ? "bg-amber-50 text-amber-700 border-amber-200"
              : "bg-emerald-50 text-emerald-700 border-emerald-200"
          }`}
        >
          {fineInfo.isOverdue ? (
            <>
              <AlertTriangle className="h-3 w-3" /> Overdue
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3 w-3" /> Active Loan
            </>
          )}
        </span>
      </div>

      <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs font-medium">
        <div className="space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
            <Calendar className="h-3 w-3" /> Issue Date
          </span>
          <p className="text-slate-700 font-mono">
            {new Date(loan.issuedDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
            <Clock className="h-3 w-3" /> Due Date
          </span>
          <p
            className={`font-mono font-bold ${
              fineInfo.isOverdue ? "text-rose-600" : "text-slate-900"
            }`}
          >
            {due.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* Due Status Banner */}
      <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        {fineInfo.isOverdue ? (
          <div className="flex items-center justify-between w-full p-2.5 rounded-xl bg-rose-50 border border-rose-100">
            <span className="text-rose-800 font-semibold text-[11px]">
              Overdue by {fineInfo.overdueDays} day(s) (₹5.00/day)
            </span>
            <span className="font-mono font-extrabold text-rose-700 text-sm">
              ₹{fineInfo.calculatedFine.toFixed(2)} Fine
            </span>
          </div>
        ) : (
          <span className="text-slate-500 text-[11px]">
            {diffDays === 0 ? (
              <strong className="text-amber-600">Due today! Return to circulation counter.</strong>
            ) : (
              <>
                Return window closes in <strong>{diffDays} day(s)</strong>
              </>
            )}
          </span>
        )}
      </div>
    </div>
  );
}