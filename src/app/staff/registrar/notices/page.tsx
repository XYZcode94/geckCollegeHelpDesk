"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Bell,
  PlusCircle,
  Search,
  Trash2,
  Edit2,
  AlertTriangle,
  FileText,
  Paperclip,
  Calendar,
  RefreshCw,
  Loader2,
  ArrowLeft,
  X,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmDialog";

interface Notice {
  id: string;
  title: string;
  description: string;
  category: string;
  isImportant: boolean;
  fileUrl?: string | null;
  fileType?: string | null;
  date: string;
}

const CATEGORIES = [
  "ALL",
  "ACADEMICS",
  "EXAMINATIONS",
  "EVENTS",
  "PLACEMENT",
  "ADMINISTRATIVE",
  "HOSTEL",
];

export default function RegistrarNoticesPage() {
  const confirm = useConfirm();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Modal State for Editing
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("ADMINISTRATIVE");
  const [editIsImportant, setEditIsImportant] = useState(false);
  const [editFileUrl, setEditFileUrl] = useState("");
  const [editFileType, setEditFileType] = useState("PDF");
  const [updating, setUpdating] = useState(false);

  // Form State for Quick Publish Panel
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formCategory, setFormCategory] = useState("ADMINISTRATIVE");
  const [formIsImportant, setFormIsImportant] = useState(false);
  const [formFileUrl, setFormFileUrl] = useState("");
  const [formFileType, setFormFileType] = useState("PDF");
  const [publishing, setPublishing] = useState(false);

  // Notification Toast
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/notices", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotices(data.data || []);
      }
    } catch (err) {
      console.error("Failed to load notices:", err);
      showNotification("error", "Unable to load gazette records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formDescription.trim()) {
      showNotification("error", "Title and description are required.");
      return;
    }

    setPublishing(true);
    try {
      const payload = {
        title: formTitle.trim(),
        description: formDescription.trim(),
        category: formCategory,
        isImportant: formIsImportant,
        fileUrl: formFileUrl.trim() || null,
        fileType: formFileUrl.trim() ? formFileType : null,
      };

      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to publish notice.");
      }

      showNotification("success", "Notice published to campus feed.");
      setFormTitle("");
      setFormDescription("");
      setFormCategory("ADMINISTRATIVE");
      setFormIsImportant(false);
      setFormFileUrl("");
      setFormFileType("PDF");
      fetchNotices();
    } catch (err: any) {
      showNotification("error", err.message || "Failed to publish notice.");
    } finally {
      setPublishing(false);
    }
  };

  const handleOpenEditModal = (notice: Notice) => {
    setEditingId(notice.id);
    setEditTitle(notice.title);
    setEditDescription(notice.description);
    setEditCategory(notice.category);
    setEditIsImportant(notice.isImportant);
    setEditFileUrl(notice.fileUrl || "");
    setEditFileType(notice.fileType || "PDF");
    setIsEditModalOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim() || !editDescription.trim()) {
      showNotification("error", "Title and description are required.");
      return;
    }

    setUpdating(true);
    try {
      const payload = {
        title: editTitle.trim(),
        description: editDescription.trim(),
        category: editCategory,
        isImportant: editIsImportant,
        fileUrl: editFileUrl.trim() || null,
        fileType: editFileUrl.trim() ? editFileType : null,
      };

      const res = await fetch(`/api/notices/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update notice.");
      }

      showNotification("success", "Circular updated successfully.");
      setIsEditModalOpen(false);
      fetchNotices();
    } catch (err: any) {
      showNotification("error", err.message || "Failed to update notice.");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirm({
      title: "Delete official notice?",
      description: "Are you sure you want to retract and delete this official notice?",
      confirmLabel: "Delete Notice",
      variant: "danger",
    });
    if (!ok) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/notices/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to retract notice.");
      }

      showNotification("success", "Notice permanently retracted from bulletin.");
      setNotices((prev) => prev.filter((n) => n.id !== id));
    } catch (err: any) {
      showNotification("error", err.message || "Failed to delete notice.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredNotices = useMemo(() => {
    return notices.filter((item) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
      const matchesCategory =
        selectedCategory === "ALL" || item.category.toUpperCase() === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [notices, searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen bg-background text-foreground py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6 pb-20">
      {/* Dynamic Feedback Banner */}
      {notification && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2.5 shadow-xs transition-all ${
            notification.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
              : "bg-destructive/10 border-destructive/20 text-destructive"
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

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <Link
              href="/staff/registrar/dashboard"
              className="inline-flex items-center gap-1.5 min-h-10 sm:min-h-0 text-xs font-semibold text-muted-foreground hover:text-foreground mb-2 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Registrar Console</span>
            </Link>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-primary/10 text-primary border border-primary/20 uppercase">
                Registrar Directorate
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground mt-1">
              Gazette & Circular Management
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">
              Broadcast regulatory orders, academic alerts, and departmental memorandums to all portals
            </p>
          </div>

          <button
            type="button"
            onClick={fetchNotices}
            disabled={loading}
            className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-card text-xs font-bold text-foreground hover:bg-muted transition-colors disabled:opacity-50 cursor-pointer shadow-xs shrink-0"
            title="Refresh Records"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-primary ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Dual Panel Operations: Quick Publish & Active Bulletin */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Column (5 cols): Draft & Publish Panel */}
        <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-border pb-3">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <PlusCircle className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Draft Campus Circular</h2>
              <p className="text-[11px] text-muted-foreground">Broadcast official announcement across portals</p>
            </div>
          </div>

          <form onSubmit={handlePublish} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Circular Title *</label>
              <input
                type="text"
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g. Schedule for Odd Semester Mid-Term Examinations 2026"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground font-medium outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Classification *</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground font-medium outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  {CATEGORIES.filter((c) => c !== "ALL").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Document Format</label>
                <select
                  value={formFileType}
                  onChange={(e) => setFormFileType(e.target.value)}
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground font-mono outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="PDF">PDF (Gazette)</option>
                  <option value="IMAGE">Poster (PNG/JPG)</option>
                  <option value="DOC">Word Document (DOCX)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Directive Details / Text *</label>
              <textarea
                rows={4}
                required
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Full regulatory text, datesheet details, or administrative requirements..."
                className="w-full p-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground leading-relaxed outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Attachment URL (Optional)</label>
              <input
                type="url"
                value={formFileUrl}
                onChange={(e) => setFormFileUrl(e.target.value)}
                placeholder="https://storage.college.edu/documents/circular-2026.pdf"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground font-mono outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <label className="flex items-center gap-2.5 min-h-11 p-2.5 rounded-xl border border-border bg-muted/20 cursor-pointer">
              <input
                type="checkbox"
                checked={formIsImportant}
                onChange={(e) => setFormIsImportant(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary h-4 w-4 shrink-0"
              />
              <span className="text-xs font-semibold text-foreground">
                Flag as Urgent Advisory (Pinned to top)
              </span>
            </label>

            <button
              type="submit"
              disabled={publishing}
              className="w-full min-h-11 sm:min-h-0 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary text-primary-foreground font-bold text-xs shadow-xs hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
            >
              {publishing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Bell className="h-4 w-4" />
              )}
              <span>Publish Circular</span>
            </button>
          </form>
        </div>

        {/* Right Column (7 cols): Active Notices Management */}
        <div className="lg:col-span-7 space-y-4">
          {/* Search and Category Filter Strip */}
          <div className="rounded-2xl border border-border bg-card p-3.5 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search circulars..."
                className="w-full h-10 sm:h-9 pl-9 pr-3 rounded-lg border border-border bg-background text-base sm:text-xs font-medium text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto text-xs pb-1 sm:pb-0 no-scrollbar">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-9 sm:min-h-0 px-2.5 py-1 rounded-lg font-bold whitespace-nowrap transition cursor-pointer text-[11px] shrink-0 ${
                    selectedCategory === cat
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Notices Feed */}
          {loading ? (
            <div className="py-20 text-center text-xs text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
              Loading circular catalog...
            </div>
          ) : filteredNotices.length === 0 ? (
            <div className="p-12 border border-dashed border-border rounded-3xl bg-card text-center text-xs text-muted-foreground space-y-2">
              <FileText className="h-8 w-8 mx-auto text-muted-foreground/60" />
              <p className="font-semibold text-foreground text-sm">No circulars found</p>
              <p className="max-w-sm mx-auto">
                No active announcements match your query. Use the draft panel to publish one.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotices.map((notice) => (
                <div
                  key={notice.id}
                  className={`rounded-2xl border bg-card p-4 sm:p-5 shadow-xs transition hover:border-primary/40 space-y-3 ${
                    notice.isImportant ? "border-amber-500/30 bg-amber-500/[0.02]" : "border-border"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-primary/10 text-primary border border-primary/20">
                        {notice.category}
                      </span>
                      {notice.isImportant && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase font-mono bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                          <AlertTriangle className="h-3 w-3" /> Priority
                        </span>
                      )}
                    </div>

                    <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1" suppressHydrationWarning>
                      <Calendar className="h-3 w-3" />
                      {new Date(notice.date).toLocaleDateString()}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-foreground leading-snug">{notice.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-3 leading-relaxed whitespace-pre-wrap">
                      {notice.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                    {notice.fileUrl ? (
                      <a
                        href={notice.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-primary hover:underline"
                      >
                        <Paperclip className="h-3.5 w-3.5" />
                        <span>{notice.fileType || "Attachment"}</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ) : (
                      <span className="text-[11px] text-muted-foreground italic">No Attachment</span>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(notice)}
                        aria-label="Edit Notice"
                        className="h-9 w-9 sm:h-auto sm:w-auto sm:p-1.5 inline-flex items-center justify-center rounded-lg border border-border bg-background hover:bg-muted text-foreground transition cursor-pointer"
                        title="Edit Notice"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(notice.id)}
                        disabled={deletingId === notice.id}
                        aria-label="Retract Notice"
                        className="h-9 w-9 sm:h-auto sm:w-auto sm:p-1.5 inline-flex items-center justify-center rounded-lg border border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive/20 transition cursor-pointer disabled:opacity-50"
                        title="Retract Notice"
                      >
                        {deletingId === notice.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Notice Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-xl rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-2xl space-y-5 max-h-[90dvh] overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-primary/10 text-primary shrink-0">
                  <Edit2 className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-foreground truncate">Edit Circular Details</h3>
                  <p className="text-[11px] text-muted-foreground">Changes reflect on public & student bulletin boards</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                aria-label="Close modal"
                className="h-10 w-10 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Circular Title *</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground font-medium outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Classification *</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground font-medium outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    {CATEGORIES.filter((c) => c !== "ALL").map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Document Format</label>
                  <select
                    value={editFileType}
                    onChange={(e) => setEditFileType(e.target.value)}
                    className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground font-mono outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    <option value="PDF">PDF (Gazette)</option>
                    <option value="IMAGE">Poster (PNG/JPG)</option>
                    <option value="DOC">Word Document (DOCX)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Directive Details / Text *</label>
                <textarea
                  rows={4}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full p-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground leading-relaxed outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Attachment URL (Optional)</label>
                <input
                  type="url"
                  value={editFileUrl}
                  onChange={(e) => setEditFileUrl(e.target.value)}
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground font-mono outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <label className="flex items-center gap-2.5 min-h-11 p-2.5 rounded-xl border border-border bg-muted/20 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editIsImportant}
                  onChange={(e) => setEditIsImportant(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary h-4 w-4 shrink-0"
                />
                <span className="text-xs font-semibold text-foreground">
                  Flag as Urgent Advisory (Pinned to top)
                </span>
              </label>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 px-4 py-2 rounded-xl border border-border text-muted-foreground hover:bg-muted text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
                >
                  {updating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Edit2 className="h-4 w-4" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}