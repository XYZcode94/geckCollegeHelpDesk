"use client";

import React, { useState, useTransition } from "react";
import { BookCheckoutModal } from "@/components/librarian/BookCheckoutModal";
import { BookReturnModal } from "@/components/librarian/BookReturnModal";
import { computeOverdueFine } from "@/lib/fineCalculator";
import {
  BookOpen,
  ArrowLeftRight,
  Search,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Library,
  Layers,
  Plus,
} from "lucide-react";
import type {
  LibraryBook,
  CirculationTransaction,
  LibraryOverviewMetrics,
} from "@/types/library";

interface Props {
  initialMetrics: LibraryOverviewMetrics;
  initialBooks: LibraryBook[];
  initialTransactions: CirculationTransaction[];
}

export function CirculationConsole({
  initialMetrics,
  initialBooks,
  initialTransactions,
}: Props) {
  const [metrics, setMetrics] = useState<LibraryOverviewMetrics>(initialMetrics);
  const [books, setBooks] = useState<LibraryBook[]>(initialBooks);
  const [transactions, setTransactions] = useState<CirculationTransaction[]>(initialTransactions);

  const [activeTab, setActiveTab] = useState<"circulation" | "catalog">("circulation");
  const [searchQuery, setSearchQuery] = useState("");
  const [, startTransition] = useTransition();

  const [selectedBookForCheckout, setSelectedBookForCheckout] = useState<LibraryBook | null>(null);
  const [selectedTxForReturn, setSelectedTxForReturn] = useState<CirculationTransaction | null>(null);

  // Optimistic handler after successful checkout
  const handleCheckoutSuccess = (newTx: CirculationTransaction, bookId: string) => {
    startTransition(() => {
      // 1. Decrement available copies in book state
      setBooks((prev) =>
        prev.map((b) =>
          b.id === bookId
            ? {
                ...b,
                availableCopies: Math.max(0, b.availableCopies - 1),
                status: b.availableCopies - 1 <= 0 ? "ISSUED" : "AVAILABLE",
              }
            : b
        )
      );

      // 2. Prepend new active loan transaction
      setTransactions((prev) => [newTx, ...prev]);

      // 3. Increment metrics
      setMetrics((prev) => ({
        ...prev,
        activeIssues: prev.activeIssues + 1,
      }));
    });
  };

  // Optimistic handler after successful return
  const handleReturnSuccess = (returnedTx: CirculationTransaction) => {
    startTransition(() => {
      // 1. Mark transaction returned
      setTransactions((prev) =>
        prev.map((t) => (t.id === returnedTx.id ? { ...t, ...returnedTx } : t))
      );

      // 2. Increment copies in book catalog
      setBooks((prev) =>
        prev.map((b) =>
          b.id === returnedTx.bookId
            ? {
                ...b,
                availableCopies: b.availableCopies + 1,
                status: "AVAILABLE",
              }
            : b
        )
      );

      // 3. Decrement active issues in metrics
      setMetrics((prev) => ({
        ...prev,
        activeIssues: Math.max(0, prev.activeIssues - 1),
        overdueIssues:
          new Date(returnedTx.dueDate) < new Date()
            ? Math.max(0, prev.overdueIssues - 1)
            : prev.overdueIssues,
      }));
    });
  };

  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.isbn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeTransactions = transactions.filter((t) => t.status === "ISSUED");

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-5 rounded-2xl border border-border bg-card">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <Library className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Total Catalog Titles
              </span>
              <p className="text-2xl font-black text-foreground">{metrics.totalTitles}</p>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <ArrowLeftRight className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Active Circulations
              </span>
              <p className="text-2xl font-black text-foreground">{metrics.activeIssues}</p>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-destructive/10 text-destructive">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Overdue Loans
              </span>
              <p className="text-2xl font-black text-foreground">{metrics.overdueIssues}</p>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Clock3 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Library Grievances
              </span>
              <p className="text-2xl font-black text-foreground">{metrics.pendingTicketsCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Action Bar & Navigation */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex overflow-x-auto max-w-full bg-secondary p-1 rounded-xl border border-border gap-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("circulation")}
            className={`min-h-10 sm:min-h-0 px-3.5 sm:px-4 py-2 text-xs font-extrabold uppercase tracking-wider rounded-lg transition cursor-pointer shrink-0 ${
              activeTab === "circulation"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Active Circulation ({activeTransactions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("catalog")}
            className={`min-h-10 sm:min-h-0 px-3.5 sm:px-4 py-2 text-xs font-extrabold uppercase tracking-wider rounded-lg transition cursor-pointer shrink-0 ${
              activeTab === "catalog"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Titles & Fast Checkout ({books.length})
          </button>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, author, or ISBN..."
            className="w-full h-11 sm:h-10 pl-10 pr-4 rounded-xl border border-input bg-card text-base sm:text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      </div>

      {/* Circulation Tab */}
      {activeTab === "circulation" && (
        <>
          {/* Mobile Circulation Cards */}
          <div className="md:hidden space-y-3">
            {activeTransactions.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card py-12 px-4 text-center text-muted-foreground text-xs shadow-xs">
                No active book checkouts found.
              </div>
            ) : (
              activeTransactions.map((tx) => {
                const fineInfo = computeOverdueFine(tx.dueDate);
                return (
                  <div key={tx.id} className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3 text-xs">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-foreground break-words">{tx.student.fullName}</div>
                        <div className="font-mono text-muted-foreground text-[11px]">{tx.student.rollNo}</div>
                      </div>
                      {fineInfo.isOverdue ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-destructive/30 bg-destructive/10 text-destructive text-[10px] font-bold uppercase shrink-0">
                          <AlertTriangle className="h-3 w-3" /> Overdue (₹{fineInfo.calculatedFine.toFixed(2)})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase shrink-0">
                          <CheckCircle2 className="h-3 w-3" /> Normal
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-foreground break-words">{tx.book.title}</div>
                      <div className="font-mono text-primary text-[11px]">{tx.book.isbn}</div>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 text-[11px] font-mono text-muted-foreground">
                      <span>
                        Issued:{" "}
                        {new Date(tx.issuedDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                      <span className={fineInfo.isOverdue ? "text-destructive font-bold" : "text-foreground"}>
                        Due:{" "}
                        {new Date(tx.dueDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedTxForReturn(tx)}
                      className="w-full editorial-button min-h-11 justify-center text-xs cursor-pointer"
                    >
                      Return Book
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Circulation Table */}
          <div className="hidden md:block rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left border-collapse text-xs">
              <thead className="bg-secondary/60 border-b border-border text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-3.5 px-4">Borrower Details</th>
                  <th className="py-3.5 px-4">Book Title / ISBN</th>
                  <th className="py-3.5 px-4">Issued On</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4">Current Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {activeTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-muted-foreground">
                      No active book checkouts found.
                    </td>
                  </tr>
                ) : (
                  activeTransactions.map((tx) => {
                    const fineInfo = computeOverdueFine(tx.dueDate);
                    return (
                      <tr key={tx.id} className="hover:bg-secondary/30 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-foreground">{tx.student.fullName}</div>
                          <div className="font-mono text-muted-foreground text-[11px]">
                            {tx.student.rollNo}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-foreground">{tx.book.title}</div>
                          <div className="font-mono text-primary text-[11px]">{tx.book.isbn}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-muted-foreground">
                          {new Date(tx.issuedDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          <span
                            className={
                              fineInfo.isOverdue ? "text-destructive font-bold" : "text-foreground"
                            }
                          >
                            {new Date(tx.dueDate).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {fineInfo.isOverdue ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-destructive/30 bg-destructive/10 text-destructive text-[10px] font-bold uppercase">
                              <AlertTriangle className="h-3 w-3" /> Overdue (₹{fineInfo.calculatedFine.toFixed(2)})
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase">
                              <CheckCircle2 className="h-3 w-3" /> Normal
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedTxForReturn(tx)}
                            className="editorial-button h-8 px-3 text-[11px] cursor-pointer"
                          >
                            Return Book
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Catalog & Instant Checkout Tab */}
      {activeTab === "catalog" && (
        <>
          {/* Mobile Catalog Cards */}
          <div className="md:hidden space-y-3">
            {filteredBooks.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card py-12 px-4 text-center text-muted-foreground text-xs shadow-xs">
                No matching books found in repository.
              </div>
            ) : (
              filteredBooks.map((book) => (
                <div key={book.id} className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="font-mono font-bold text-primary">{book.isbn}</span>
                    <span
                      className={`inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border shrink-0 ${
                        book.availableCopies > 0
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/25 dark:text-emerald-400"
                          : "bg-destructive/10 text-destructive border-destructive/25"
                      }`}
                    >
                      {book.availableCopies > 0 ? "IN STOCK" : "OUT OF STOCK"}
                    </span>
                  </div>
                  <div>
                    <div className="font-bold text-foreground break-words">{book.title}</div>
                    <div className="text-muted-foreground text-[11px] mt-0.5">
                      By {book.author} {book.edition && `· ${book.edition} Ed.`}
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-foreground">
                    {book.availableCopies} / {book.totalCopies} copies available
                  </div>
                  <button
                    type="button"
                    disabled={book.availableCopies <= 0}
                    onClick={() => setSelectedBookForCheckout(book)}
                    className="w-full editorial-button min-h-11 justify-center text-xs cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[3]" />
                    <span>Issue to Student</span>
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Desktop Catalog Table */}
          <div className="hidden md:block rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left border-collapse text-xs">
              <thead className="bg-secondary/60 border-b border-border text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-3.5 px-4">ISBN</th>
                  <th className="py-3.5 px-4">Title & Author</th>
                  <th className="py-3.5 px-4">Inventory Availability</th>
                  <th className="py-3.5 px-4">Catalog Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredBooks.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-muted-foreground">
                      No matching books found in repository.
                    </td>
                  </tr>
                ) : (
                  filteredBooks.map((book) => (
                    <tr key={book.id} className="hover:bg-secondary/30 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-primary">
                        {book.isbn}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-foreground">{book.title}</div>
                        <div className="text-muted-foreground text-[11px]">
                          By {book.author} {book.edition && `· ${book.edition} Ed.`}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-foreground">
                          {book.availableCopies} / {book.totalCopies} copies available
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border ${
                            book.availableCopies > 0
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/25 dark:text-emerald-400"
                              : "bg-destructive/10 text-destructive border-destructive/25"
                          }`}
                        >
                          {book.availableCopies > 0 ? "IN STOCK" : "OUT OF STOCK"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          disabled={book.availableCopies <= 0}
                          onClick={() => setSelectedBookForCheckout(book)}
                          className="editorial-button h-8 px-3 text-[11px] cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                        >
                          <Plus className="h-3 w-3 stroke-[3]" />
                          <span>Issue to Student</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Modal Portals */}
      {selectedBookForCheckout && (
        <BookCheckoutModal
          book={selectedBookForCheckout}
          onSuccess={handleCheckoutSuccess}
          onClose={() => setSelectedBookForCheckout(null)}
        />
      )}

      {selectedTxForReturn && (
        <BookReturnModal
          transaction={selectedTxForReturn}
          onSuccess={handleReturnSuccess}
          onClose={() => setSelectedTxForReturn(null)}
        />
      )}
    </div>
  );
}