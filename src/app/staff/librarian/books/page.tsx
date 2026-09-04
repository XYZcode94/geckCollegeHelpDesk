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
  BookmarkPlus,
  RotateCcw,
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

  // Add Book Form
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

  // Issue Book Form
  const [issueBookTarget, setIssueBookTarget] = useState<Book | null>(null);
  const [issueRollNo, setIssueRollNo] = useState("");
  const [issueDays, setIssueDays] = useState(14);
  const [issuing, setIssuing] = useState(false);

  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const url = query ? `/api/staff/librarian/books?query=${encodeURIComponent(query)}` : "/api/staff/librarian/books";
      const res = await fetch(url);
      const json = await res.json();
      if (res.ok && json.success) {
        setBooks(json.data);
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
        throw new Error(json.message || "Failed to add book.");
      }

      setNotification({ type: "success", message: `Book "${bookForm.title}" added to catalog.` });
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
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Library Book Inventory</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage titles, editions, stock levels, and issue volumes to verified students
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Add Title</span>
          </button>
          <button
            onClick={fetchBooks}
            className="p-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {notification && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            notification.type === "success"
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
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

      {/* Search Filter */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, author, or ISBN..."
          className="w-full pl-10 pr-3 py-2 rounded-xl border border-border bg-background text-xs outline-none focus:border-indigo-600"
        />
      </div>

      {/* Catalog Table */}
      {loading ? (
        <div className="py-24 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Loading catalog...
        </div>
      ) : books.length === 0 ? (
        <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
          No books found matching criteria.
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border text-muted-foreground bg-muted/20">
                <tr>
                  <th className="p-3.5">ISBN</th>
                  <th className="p-3.5">Title</th>
                  <th className="p-3.5">Author</th>
                  <th className="p-3.5">Edition</th>
                  <th className="p-3.5">Stock Status</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {books.map((b) => (
                  <tr key={b.id} className="hover:bg-muted/30 transition">
                    <td className="p-3.5 font-mono font-bold text-foreground">{b.isbn}</td>
                    <td className="p-3.5 font-semibold text-foreground">{b.title}</td>
                    <td className="p-3.5 text-muted-foreground">{b.author}</td>
                    <td className="p-3.5 text-muted-foreground">{b.edition || "Standard"}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          b.availableCopies > 0
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-rose-500/10 text-rose-600"
                        }`}
                      >
                        {b.availableCopies} / {b.totalCopies} Available
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => setIssueBookTarget(b)}
                        disabled={b.availableCopies <= 0}
                        className="px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted disabled:opacity-40 text-xs font-semibold transition"
                      >
                        Issue Book
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Book Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-2xl max-w-md w-full space-y-4">
            <h3 className="text-sm font-bold">Register New Book in Catalog</h3>
            <form onSubmit={handleAddBook} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-muted-foreground block mb-1">ISBN Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 978-0131103627"
                  value={bookForm.isbn}
                  onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600 uppercase"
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
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Author *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Brian W. Kernighan, Dennis M. Ritchie"
                  value={bookForm.author}
                  onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Publisher</label>
                  <input
                    type="text"
                    placeholder="Prentice Hall"
                    value={bookForm.publisher}
                    onChange={(e) => setBookForm({ ...bookForm, publisher: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Total Copies *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={bookForm.totalCopies}
                    onChange={(e) => setBookForm({ ...bookForm, totalCopies: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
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
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-2xl max-w-md w-full space-y-4">
            <div>
              <h3 className="text-sm font-bold">Issue Book to Student</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {issueBookTarget.title} ({issueBookTarget.isbn})
              </p>
            </div>

            <form onSubmit={handleIssueBook} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Student Roll Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 23CSE041"
                  value={issueRollNo}
                  onChange={(e) => setIssueRollNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600 uppercase font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Issue Period (Days)</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={issueDays}
                  onChange={(e) => setIssueDays(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIssueBookTarget(null)}
                  className="px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={issuing}
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  {issuing ? "Issuing..." : "Confirm Issue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}