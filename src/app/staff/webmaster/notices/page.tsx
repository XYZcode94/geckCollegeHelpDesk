"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Bell,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Upload,
  X,
  FileText,
  ExternalLink,
  ShieldAlert,
  ArrowLeft,
} from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmDialog";

interface NoticeItem {
  id: string;
  title: string;
  description: string;
  category: string;
  isImportant: boolean;
  fileUrl?: string | null;
  fileType?: string | null;
  date: string;
}

const NOTICE_CATEGORIES = [
  "Administrative",
  "Academics",
  "Examinations",
  "Admissions",
  "Tenders",
  "Events & Sports",
  "Scholarships",
];

export default function WebmasterNoticesPage() {
  const confirm = useConfirm();
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [importanceFilter, setImportanceFilter] = useState("ALL");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<NoticeItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: NOTICE_CATEGORIES[0],
    isImportant: false,
    fileUrl: "",
    fileType: "PDF",
  });

  const fetchNotices = async () => {
    setLoading(true);
    setActionError(null);
    try {
      const res = await fetch("/api/staff/webmaster/notices");
      if (res.status === 401 || res.status === 403) {
        window.location.href = "/staff/login?from=/staff/webmaster/notices";
        return;
      }
      const data = await res.json();
      if (data.success && Array.isArray(data.notices)) {
        setNotices(data.notices);
      } else {
        setNotices([]);
      }
    } catch {
      setActionError("Failed to fetch announcements from the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const openCreateModal = () => {
    setEditingNotice(null);
    setSelectedFile(null);
    setFormData({
      title: "",
      description: "",
      category: NOTICE_CATEGORIES[0],
      isImportant: false,
      fileUrl: "",
      fileType: "PDF",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: NoticeItem) => {
    setEditingNotice(item);
    setSelectedFile(null);
    setFormData({
      title: item.title,
      description: item.description,
      category: item.category,
      isImportant: item.isImportant,
      fileUrl: item.fileUrl || "",
      fileType: item.fileType || "PDF",
    });
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setUploadingFile(true);
    setActionError(null);

    try {
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("folder", "notices");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: uploadData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "File upload failed.");
      }

      const uploadedUrl = json.url || json.fileUrl;
      const extension = file.name.split(".").pop()?.toUpperCase() || "PDF";

      setFormData((prev) => ({
        ...prev,
        fileUrl: uploadedUrl,
        fileType: extension,
      }));
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Upload error.");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setActionError(null);

    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        isImportant: formData.isImportant,
        fileUrl: formData.fileUrl.trim() || null,
        fileType: formData.fileUrl.trim() ? formData.fileType : null,
      };

      const url = editingNotice
        ? `/api/staff/webmaster/notices?id=${editingNotice.id}`
        : "/api/staff/webmaster/notices";

      const method = editingNotice ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();
      if (!res.ok || !resData.success) {
        throw new Error(resData.message || "Failed to save circular.");
      }

      setIsModalOpen(false);
      fetchNotices();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error saving announcement.");
    } finally {
      setSaving(false);
    }
  };

  const toggleImportance = async (item: NoticeItem) => {
    try {
      const res = await fetch(`/api/staff/webmaster/notices?id=${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isImportant: !item.isImportant }),
      });
      if (res.ok) {
        setNotices((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, isImportant: !item.isImportant } : n))
        );
      }
    } catch {
      setActionError("Failed to toggle important state.");
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const ok = await confirm({
      title: "Delete notice?",
      description: `Are you sure you want to delete "${title}"?`,
      confirmLabel: "Delete Notice",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/staff/webmaster/notices?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setNotices((prev) => prev.filter((n) => n.id !== id));
      } else {
        const data = await res.json();
        throw new Error(data.message || "Delete operation failed.");
      }
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error deleting record.");
    }
  };

  const filtered = useMemo(() => {
    return notices.filter((item) => {
      const q = search.toLowerCase();
      const matchesSearch =
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);

      const matchesCategory = categoryFilter === "ALL" || item.category === categoryFilter;
      const matchesImportance =
        importanceFilter === "ALL" ||
        (importanceFilter === "IMPORTANT" && item.isImportant) ||
        (importanceFilter === "REGULAR" && !item.isImportant);

      return matchesSearch && matchesCategory && matchesImportance;
    });
  }, [notices, search, categoryFilter, importanceFilter]);

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 pb-20">
      {/* Top Breadcrumb Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-5">
        <div className="min-w-0">
          <Link
            href="/staff/webmaster/dashboard"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-1 transition"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Webmaster Dashboard</span>
          </Link>
          <div className="flex items-center gap-2 text-primary font-semibold text-xs mb-1">
            <Bell className="h-4 w-4 shrink-0" />
            <span>Institutional Notices & Marquee Ticker</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground truncate">
            Notice Board & Circulars CMS
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5 max-w-2xl">
            Publish academic circulars, exam datesheets, and urgent alerts directly to the public notice board and homepage marquee ticker.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 shadow-xs cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Broadcast New Notice</span>
        </button>
      </div>

      {/* Action Error Banner */}
      {actionError && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-medium break-words">{actionError}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-card border border-border p-3 rounded-2xl shadow-xs">
        <div className="relative flex-1 min-w-0 sm:min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <input
            type="text"
            placeholder="Search notice titles, categories, keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-11 sm:min-h-0 pl-9 pr-3 py-2 sm:py-1.5 border border-input rounded-xl bg-background text-base sm:text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 self-stretch md:self-auto shrink-0">
          <Filter className="h-3.5 w-3.5 text-muted-foreground hidden sm:block shrink-0" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 py-2 sm:py-1.5 px-2.5 text-base sm:text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer"
          >
            <option value="ALL">All Categories</option>
            {NOTICE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={importanceFilter}
            onChange={(e) => setImportanceFilter(e.target.value)}
            className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 py-2 sm:py-1.5 px-2.5 text-base sm:text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer"
          >
            <option value="ALL">All Priority</option>
            <option value="IMPORTANT">Urgent Ticker Priority</option>
            <option value="REGULAR">Regular Announcements</option>
          </select>

          <button
            onClick={fetchNotices}
            disabled={loading}
            aria-label="Refresh notices"
            className="h-11 w-11 sm:h-auto sm:w-auto sm:p-2 inline-flex items-center justify-center rounded-xl border border-border hover:bg-muted text-muted-foreground transition cursor-pointer disabled:opacity-50 shrink-0"
            title="Refresh list"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Notices List & Table */}
      <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span>Synchronizing notice records...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground space-y-3">
            <Bell className="h-8 w-8 mx-auto text-muted-foreground/60" />
            <p>No notices match your current filters. Click &quot;Broadcast New Notice&quot; to post a circular.</p>
          </div>
        ) : (
          <>
            {/* Mobile Notices Cards */}
            <div className="md:hidden divide-y divide-border">
              {filtered.map((item) => (
                <div key={item.id} className="p-4 space-y-3 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-foreground break-words">{item.title}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary font-medium text-[10px]">
                          {item.category}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {new Date(item.date).toLocaleDateString("en-IN", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleImportance(item)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold cursor-pointer border transition shrink-0 ${
                        item.isImportant
                          ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                          : "bg-muted text-muted-foreground border-border"
                      }`}
                    >
                      {item.isImportant ? (
                        <>
                          <ShieldAlert className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                          <span>Urgent</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Standard</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-muted-foreground line-clamp-2 break-words">{item.description}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
                    {item.fileUrl ? (
                      <a
                        href={item.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-primary hover:underline text-[11px] font-medium"
                      >
                        <FileText className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                        <span>View {item.fileType || "PDF"} Attachment</span>
                        <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                      </a>
                    ) : (
                      <span className="text-muted-foreground text-[10px]">No attachment</span>
                    )}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEditModal(item)}
                        aria-label="Edit Notice"
                        className="h-10 w-10 inline-flex items-center justify-center rounded-xl border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.title)}
                        aria-label="Delete Notice"
                        className="h-10 w-10 inline-flex items-center justify-center rounded-xl border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/20 text-muted-foreground font-semibold">
                  <th className="py-3 px-4 w-[40%]">Circular Title & Summary</th>
                  <th className="py-3 px-3 w-[15%]">Category & Date</th>
                  <th className="py-3 px-3 w-[20%]">Document Attachment</th>
                  <th className="py-3 px-3 w-[15%]">Priority State</th>
                  <th className="py-3 px-4 text-right w-[10%]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3.5 px-4 min-w-0">
                      <div className="font-bold text-foreground truncate">{item.title}</div>
                      <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2 break-words">
                        {item.description}
                      </p>
                    </td>

                    <td className="py-3.5 px-3 min-w-0 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary font-medium text-[10px] block w-fit">
                        {item.category}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono mt-1 block">
                        {new Date(item.date).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 min-w-0">
                      {item.fileUrl ? (
                        <a
                          href={item.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-primary hover:underline text-[11px] font-medium truncate max-w-full"
                        >
                          <FileText className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                          <span className="truncate">View {item.fileType || "PDF"} Attachment</span>
                          <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                        </a>
                      ) : (
                        <span className="text-muted-foreground text-[10px]">No attachment</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        onClick={() => toggleImportance(item)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer border transition ${
                          item.isImportant
                            ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/20"
                            : "bg-muted text-muted-foreground border-border hover:bg-muted/80"
                        }`}
                        title="Click to toggle urgent ticker priority"
                      >
                        {item.isImportant ? (
                          <>
                            <ShieldAlert className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                            <span>Urgent Marquee</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Standard</span>
                          </>
                        )}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                          title="Edit Notice"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, item.title)}
                          className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                          title="Delete Notice"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {/* Editor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4">
          <div className="relative w-full max-w-xl rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-2xl space-y-4 text-foreground max-h-[90dvh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-border/80 pb-3 shrink-0">
              <h2 className="text-base font-bold truncate pr-2">
                {editingNotice ? "Edit Circular Notification" : "Publish New Circular"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="h-10 w-10 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs overflow-y-auto overscroll-contain pr-1 flex-1">
              <div className="space-y-1">
                <label className="font-semibold text-foreground">Notice Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Odd Semester 2026-27 Enrollment & Document Verification"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary shadow-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary shadow-xs cursor-pointer"
                >
                  {NOTICE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Summary & Description *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide circular instructions, eligibility criteria, submission deadlines..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs resize-none"
                />
              </div>

              {/* Upload Attachment */}
              <div className="space-y-1">
                <label className="font-semibold text-foreground">Attach Circular Document (PDF / DOC)</label>
                <div className="flex items-center gap-2">
                  <label className="flex-1 flex items-center justify-center gap-2 h-9 px-3 rounded-xl border border-dashed border-border bg-muted/20 hover:bg-muted/40 cursor-pointer transition">
                    {uploadingFile ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-primary shrink-0" />
                    ) : (
                      <Upload className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    )}
                    <span className="text-muted-foreground truncate max-w-[200px]">
                      {uploadingFile
                        ? "Uploading..."
                        : selectedFile
                        ? selectedFile.name
                        : formData.fileUrl
                        ? "File attached (click to replace)"
                        : "Choose circular PDF"}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      onChange={handleFileUpload}
                      disabled={uploadingFile}
                    />
                  </label>

                  {formData.fileUrl && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, fileUrl: "" })}
                      className="p-2 rounded-xl border border-border hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition"
                      title="Remove attachment"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Priority Marquee Checkbox */}
              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-amber-500/20 bg-amber-500/5 cursor-pointer mt-2">
                <input
                  type="checkbox"
                  checked={formData.isImportant}
                  onChange={(e) => setFormData({ ...formData, isImportant: e.target.checked })}
                  className="rounded border-border text-amber-600 focus:ring-amber-500"
                />
                <div>
                  <span className="font-bold text-foreground block">
                    Mark as Urgent (Feature on Homepage Top Marquee Ticker)
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Urgent circulars appear immediately on the top yellow alert banner across the landing page.
                  </span>
                </div>
              </label>

              {/* Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-border shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto h-11 sm:h-8 px-3.5 rounded-xl border border-border text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingFile}
                  className="w-full sm:w-auto h-11 sm:h-8 px-4 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{editingNotice ? "Save Changes" : "Broadcast"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}