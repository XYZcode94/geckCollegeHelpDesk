"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import { BookOpen, Calendar, User, X, AlertCircle, CheckCircle2 } from "lucide-react";
import type { LibraryBook, CirculationTransaction } from "@/types/library";

interface Props {
  book: LibraryBook;
  onSuccess: (transaction: CirculationTransaction, bookId: string) => void;
  onClose: () => void;
}

export function BookCheckoutModal({ book, onSuccess, onClose }: Props) {
  const [rollNumber, setRollNumber] = useState("");
  const [loanDays, setLoanDays] = useState(14);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanRoll = rollNumber.trim().toUpperCase();

    if (!cleanRoll) {
      setError("Please enter a valid student Roll Number.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetcher<{
        success: boolean;
        message: string;
        data: CirculationTransaction;
      }>("/api/staff/librarian/transactions", {
        method: "POST",
        body: JSON.stringify({
          bookId: book.id,
          rollNumber: cleanRoll,
          days: loanDays,
        }),
      });

      onSuccess(response.data, book.id);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to issue book. Verify student eligibility and account status.");
    } finally {
      setLoading(false);
    }
  };

  const calculatedDueDate = new Date();
  calculatedDueDate.setDate(calculatedDueDate.getDate() + loanDays);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-secondary/50">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <h3 className="text-base font-extrabold text-foreground">Circulation Checkout</h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Book Summary Banner */}
          <div className="p-3.5 bg-secondary rounded-xl border border-border space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-primary font-bold">
              {book.isbn}
            </span>
            <h4 className="text-sm font-bold text-foreground line-clamp-1">{book.title}</h4>
            <p className="text-xs text-muted-foreground">
              By {book.author} ·{" "}
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                {book.availableCopies} available
              </span>
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Student Roll Number
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                required
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value.toUpperCase())}
                placeholder="e.g. 23CSE045"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-input bg-background font-mono text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Loan Duration
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[7, 14, 28].map((days) => (
                <button
                  type="button"
                  key={days}
                  onClick={() => setLoanDays(days)}
                  className={`py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                    loanDays === days
                      ? "bg-primary text-primary-foreground border-primary shadow-xs"
                      : "bg-background text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {days} Days
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl border border-border bg-background/50 flex items-center justify-between text-xs">
            <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
              <Calendar className="h-3.5 w-3.5 text-primary" /> Due Date Return By:
            </span>
            <span className="font-mono font-bold text-foreground">
              {calculatedDueDate.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || book.availableCopies <= 0}
              className="editorial-button h-10 px-5 text-xs justify-center cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                "Authorizing..."
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Confirm Issue</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}