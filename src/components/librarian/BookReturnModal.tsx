"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import { computeOverdueFine } from "@/lib/fineCalculator";
import { Check, AlertTriangle, ArrowLeftRight, X, AlertCircle } from "lucide-react";
import type { CirculationTransaction } from "@/types/library";

interface Props {
  transaction: CirculationTransaction;
  onSuccess: (returnedTransaction: CirculationTransaction) => void;
  onClose: () => void;
}

export function BookReturnModal({ transaction, onSuccess, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fineDetails = computeOverdueFine(transaction.dueDate);

  const handleReturn = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetcher<{
        success: boolean;
        message: string;
        data: CirculationTransaction;
      }>("/api/staff/librarian/transactions", {
        method: "PATCH",
        body: JSON.stringify({
          transactionId: transaction.id,
        }),
      });

      onSuccess(response.data);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to process return.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-secondary/50">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-primary" />
            <h3 className="text-base font-extrabold text-foreground">Circulation Return</h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Student & Book Context */}
          <div className="p-4 bg-secondary/60 rounded-xl border border-border space-y-2">
            <div>
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">
                Item Title
              </span>
              <h4 className="text-sm font-bold text-foreground">{transaction.book.title}</h4>
              <p className="text-xs font-mono text-primary font-semibold">{transaction.book.isbn}</p>
            </div>

            <div className="pt-2 border-t border-border/80 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Borrower:</span>
              <span className="font-bold text-foreground">
                {transaction.student.fullName} ({transaction.student.rollNo})
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Due Date:</span>
              <span className="font-mono font-semibold text-foreground">
                {new Date(transaction.dueDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>

          {/* Fine Assessment Callout */}
          {fineDetails.isOverdue ? (
            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider">
                <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>Overdue Penalty Calculated</span>
              </div>
              <p className="text-xs leading-5">
                This item is past its due date by <strong>{fineDetails.overdueDays} day(s)</strong>.
                Standard fee rate is ₹5.00/day.
              </p>
              <div className="pt-2 flex items-center justify-between font-mono font-extrabold text-sm">
                <span>Accrued Fine:</span>
                <span className="text-base text-destructive">₹{fineDetails.calculatedFine.toFixed(2)}</span>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs rounded-xl flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0" />
              <span>Returned on schedule. No overdue fees accrued.</span>
            </div>
          )}

          <div className="pt-3 flex justify-end gap-2 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleReturn}
              className="editorial-button h-10 px-5 text-xs justify-center cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                "Processing Return..."
              ) : (
                <>
                  <Check className="h-4 w-4 stroke-[3]" />
                  <span>Confirm Check-in & Return</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}