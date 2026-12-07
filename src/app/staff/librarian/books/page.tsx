"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  PlusCircle,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher: string | null;
  edition: string | null;
  totalCopies: number;
  availableCopies: number;
  status: string;
}

export default function LibrarianBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [adding, setAdding] = useState(false);
  const [bookForm, setBookForm] = useState({
    isbn: "",
    title: "",
    author: "",
    publisher: "",
    edition: "",
    totalCopies: 1,
  });

  const [issueBookTarget, setIssueBookTarget] = useState<Book | null>(null);
  const [issueRollNo, setIssueRollNo] = useState("");
  const [issueDays, setIssueDays] = useState(14);
  const [issuing, setIssuing] = useState(false);

  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const url = query
        ? `/api/staff/librarian/books?query=${encodeURIComponent(query)}`
        : "/api/staff/librarian/books";
      const res = await fetch(url);
      const json = await res.json();
      if (res.ok && json.success) {
        setBooks(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load books:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [query]);

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    setNotification(null);

    try {
      const res = await fetch("/api/staff/librarian/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to register title.");
      }

      setNotification({ type: "success", message: `Title "${bookForm.title}" registered in catalog.` });
      setShowAddModal(false);
      setBookForm({ isbn: "", title: "", author: "", publisher: "", edition: "", totalCopies: 1 });
      fetchBooks();
    } catch (err: any) {
      setNotification({ type: "error", message: err.message || "An error occurred." });
    } finally {
      setAdding(false);
    }
  };

  const handleIssueBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueBookTarget) return;

    setIssuing(true);
    setNotification(null);

    try {
      const res = await fetch("/api/staff/librarian/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: issueBookTarget.id,
          rollNumber: issueRollNo,
          days: issueDays,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to issue book.");
      }

      setNotification({ type: "success", message: json.message });
      setIssueBookTarget(null);
      setIssueRollNo("");
      fetchBooks();
    } catch (err: any) {
      setNotification({ type: "error", message: err.message || "Failed to issue book." });
    } finally {
      setIssuing(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Library Book Inventory & Accessions
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Manage titles, copy allocations, ISBN barcodes, and circulation checkouts
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:opacity-90 transition cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Add New Title</span>
            </button>
            <button
              type="button"
              onClick={fetchBooks}
              className="h-11 w-11 sm:h-auto sm:w-auto sm:p-2 inline-flex items-center justify-center rounded-xl border border-border bg-muted/60 hover:bg-muted text-foreground transition cursor-pointer shrink-0"
              title="Refresh Catalog"
            >
              <RefreshCw className="h-4 w-4 text-primary" />
            </button>
          </div>
        </div>
      </div>

      {notification && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 shadow-xs ${
            notification.type === "success"
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
              : "border-destructive/20 bg-destructive/10 text-destructive"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, author, or ISBN barcode..."
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-card text-base sm:text-xs font-medium text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary shadow-inner"
        />
      </div>

      {/* Catalog Table */}
      {loading ? (
        <div className="py-24 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
          Loading book catalog...
        </div>
      ) : books.length === 0 ? (
        <div className="p-12 border border-dashed border-border rounded-2xl text-center text-xs text-muted-foreground">
          No books found matching the search criteria.
        </div>
      ) : (
        <>
          {/* Mobile Book Cards */}
          <div className="md:hidden space-y-3">
            {books.map((b) => (
              <div key={b.id} className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span className="font-mono font-bold text-primary">{b.isbn}</span>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      b.availableCopies > 0
                        ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                        : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                    }`}
                  >
                    {b.availableCopies} / {b.totalCopies} Available
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm break-words">{b.title}</h3>
                  <p className="text-muted-foreground mt-0.5">{b.author} · {b.edition || "Standard"}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIssueBookTarget(b)}
                  disabled={b.availableCopies <= 0}
                  className="w-full min-h-11 px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-muted disabled:opacity-40 text-xs font-bold text-foreground transition cursor-pointer"
                >
                  Issue Copy
                </button>
              </div>
            ))}
          </div>

          {/* Desktop Catalog Table */}
          <div className="hidden md:block rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs border-collapse">
              <thead className="bg-muted/50 border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="py-4 px-5">ISBN</th>
                  <th className="py-4 px-5">Title</th>
                  <th className="py-4 px-5">Author</th>
                  <th className="py-4 px-5">Edition</th>
                  <th className="py-4 px-5">Stock Health</th>
                  <th className="py-4 px-5 text-right">Circulation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {books.map((b) => (
                  <tr key={b.id} className="hover:bg-muted/30 transition">
                    <td className="py-4 px-5 font-mono font-bold text-primary">{b.isbn}</td>
                    <td className="py-4 px-5 font-semibold text-foreground">{b.title}</td>
                    <td className="py-4 px-5 text-muted-foreground">{b.author}</td>
                    <td className="py-4 px-5 text-muted-foreground">{b.edition || "Standard"}</td>
                    <td className="py-4 px-5">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          b.availableCopies > 0
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                        }`}
                      >
                        {b.availableCopies} / {b.totalCopies} Available
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => setIssueBookTarget(b)}
                        disabled={b.availableCopies <= 0}
                        className="px-3.5 py-1.5 rounded-xl border border-border bg-background hover:bg-muted disabled:opacity-40 text-xs font-bold text-foreground transition cursor-pointer"
                      >
                        Issue Copy
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Add Book Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xl max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain space-y-4">
            <div>
              <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider">Catalog Accession</span>
              <h3 className="text-sm font-bold text-foreground mt-0.5">Register New Volume</h3>
            </div>
            <form onSubmit={handleAddBook} className="space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-muted-foreground block mb-1">ISBN Barcode *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 978-0131103627"
                  value={bookForm.isbn}
                  onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground uppercase font-mono outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Book Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. The C Programming Language"
                  value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Author(s) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Brian W. Kernighan, Dennis M. Ritchie"
                  value={bookForm.author}
                  onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Publisher</label>
                  <input
                    type="text"
                    placeholder="Prentice Hall"
                    value={bookForm.publisher}
                    onChange={(e) => setBookForm({ ...bookForm, publisher: e.target.value })}
                    className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Total Copies *</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    required
                    value={bookForm.totalCopies}
                    onChange={(e) => setBookForm({ ...bookForm, totalCopies: Number(e.target.value) })}
                    className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 px-3.5 py-2 rounded-xl border border-border bg-muted hover:bg-muted/80 text-xs font-semibold text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {adding ? "Saving..." : "Save Title"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Issue Book Modal */}
      {issueBookTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xl max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain space-y-4">
            <div>
              <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider">Circulation Desk</span>
              <h3 className="text-sm font-bold text-foreground mt-0.5">Issue Volume to Student</h3>
              <p className="text-xs text-muted-foreground break-words">
                {issueBookTarget.title} ({issueBookTarget.isbn})
              </p>
            </div>

            <form onSubmit={handleIssueBook} className="space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Student Roll Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 23CSE041"
                  value={issueRollNo}
                  onChange={(e) => setIssueRollNo(e.target.value)}
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground uppercase font-mono outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Loan Period (Days)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={60}
                  value={issueDays}
                  onChange={(e) => setIssueDays(Number(e.target.value))}
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIssueBookTarget(null)}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 px-3.5 py-2 rounded-xl border border-border bg-muted hover:bg-muted/80 text-xs font-semibold text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={issuing}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {issuing ? "Issuing..." : "Confirm Checkout"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}