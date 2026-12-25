"use client";

import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import BackToHome from "@/components/navigation/BackToHome";
import {
  Calendar,
  Tag,
  AlertTriangle,
  Search,
  RefreshCw,
  FileText,
  ExternalLink,
  Paperclip,
  Download,
  Bell,
  Inbox,
  Eye,
  X,
  Share2,
  Check,
} from "lucide-react";

export interface NoticeItem {
  id: string;
  title: string;
  description: string;
  date: string;
  category: string;
  isImportant: boolean;
  fileUrl?: string | null;
  fileType?: string | null;
}

const DEFAULT_CATEGORIES = [
  "ALL",
  "General",
  "Academics",
  "Examinations",
  "Events",
  "Placement",
  "Administrative",
];

function isImageFile(fileUrl?: string | null, fileType?: string | null): boolean {
  if (!fileUrl) return false;
  const type = (fileType || "").toLowerCase();
  if (type.includes("pdf") || type.includes("doc") || type.includes("docx") || type.includes("txt")) {
    return false;
  }
  if (type.includes("image") || type.includes("png") || type.includes("jpg") || type.includes("jpeg") || type.includes("webp")) {
    return true;
  }
  // Strip query parameters before checking extension
  const cleanUrl = fileUrl.split("?")[0].toLowerCase();
  return (
    cleanUrl.endsWith(".png") ||
    cleanUrl.endsWith(".jpg") ||
    cleanUrl.endsWith(".jpeg") ||
    cleanUrl.endsWith(".webp") ||
    cleanUrl.endsWith(".gif")
  );
}

function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "Recent";
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  } catch {
    return "Recent";
  }
}

interface Props {
  initialNotices: NoticeItem[];
}

export function NoticesClientView({ initialNotices }: Props) {
  const [notices, setNotices] = useState<NoticeItem[]>(initialNotices);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [previewNotice, setPreviewNotice] = useState<NoticeItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchNotices = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notices");
      const result = await res.json();
      const rawList = result.data || result.notices;
      if (result.success && Array.isArray(rawList)) {
        setNotices(rawList);
      }
    } catch (err) {
      console.error("Failed to re-fetch notices:", err);
    } finally {
      setLoading(false);
    }
  };

  // Derive categories dynamically from notices to prevent orphan categories
  const categories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    notices.forEach((n) => {
      if (n.category) {
        // Capitalize first letter, lower remaining
        const formatted = n.category.charAt(0).toUpperCase() + n.category.slice(1).toLowerCase();
        set.add(formatted);
      }
    });
    return Array.from(set);
  }, [notices]);

  const filteredNotices = useMemo(() => {
    return notices.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q));

      const itemCat = (item.category || "").trim().toLowerCase();
      const selectedCat = selectedCategory.trim().toLowerCase();

      const matchesCategory =
        selectedCategory === "ALL" ||
        itemCat === selectedCat ||
        (selectedCat === "general" && (!item.category || itemCat === "general"));

      return matchesSearch && matchesCategory;
    });
  }, [notices, searchQuery, selectedCategory]);

  const urgentCount = useMemo(
    () => notices.filter((n) => n.isImportant).length,
    [notices]
  );

  const handleShare = async (notice: NoticeItem) => {
    const url = typeof window !== "undefined" ? `${window.location.origin}/notices#${notice.id}` : "";
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setCopiedId(notice.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // Prevent page scroll when modal preview is active
  useEffect(() => {
    if (previewNotice) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [previewNotice]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors duration-300">
      {/* ── 1. Unified Institutional Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/50 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BackToHome currentPage="Notices & Circulars" />

          <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Bell className="h-3 w-3" />
                  Official Circular Board
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-muted border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground font-mono">
                  Real-time Bulletin
                </span>
                {urgentCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-destructive/10 border border-destructive/20 px-2 py-0.5 text-xs font-bold text-destructive">
                    <AlertTriangle className="h-3 w-3" /> {urgentCount} Urgent Action Required
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground font-serif">
                Campus Notices &amp; Administrative Circulars
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                Official regulatory orders, academic calendars, examination hall datesheets, and student recruitment notifications issued by the Office of the Registrar.
              </p>
            </div>

            <button
              onClick={fetchNotices}
              disabled={loading}
              className="inline-flex items-center gap-2 self-start md:self-auto rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs hover:bg-muted hover:border-primary/40 active:scale-[0.97] transition-[background-color,border-color,transform] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-primary" : ""}`} />
              <span>Refresh Feed</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── 2. Filters & Content Grid ── */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-6">
        {/* Search & Filter Toolbar */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search circulars by order no., keyword, topic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background pl-10 pr-4 py-2 text-base sm:text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted-foreground text-foreground"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0 scrollbar-none">
            {categories.map((cat) => {
              const active = selectedCategory.toUpperCase() === cat.toUpperCase();
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-11 sm:min-h-9 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-[color,background-color,border-color,transform] active:scale-[0.97] shrink-0 cursor-pointer ${
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border border-transparent"
                  }`}
                >
                  {cat === "ALL" ? "All Circulars" : cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Metadata Bar */}
        <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
          <span>
            Showing <strong className="font-semibold text-foreground">{filteredNotices.length}</strong> {filteredNotices.length === 1 ? "circular" : "circulars"}
            {selectedCategory !== "ALL" && ` in ${selectedCategory}`}
          </span>
          <span className="font-mono text-[11px]">Academic Session 2026-27</span>
        </div>

        {/* Circulars List Feed */}
        <div className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground space-y-3">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto text-primary" />
              <p className="text-xs sm:text-sm font-medium">Synchronizing live circular bulletin from database...</p>
            </div>
          ) : filteredNotices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center text-muted-foreground space-y-3">
              <div className="h-12 w-12 rounded-2xl bg-muted border border-border flex items-center justify-center mx-auto text-muted-foreground/60">
                <Inbox className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-bold text-foreground">No circulars found</h3>
              <p className="text-xs max-w-sm mx-auto">
                No active announcements match your query. Try clearing the search keyword or selecting another category.
              </p>
            </div>
          ) : (
            filteredNotices.map((notice) => {
              const showImageBanner = isImageFile(notice.fileUrl, notice.fileType);
              const isPdf =
                (notice.fileType || "").toLowerCase().includes("pdf") ||
                (notice.fileUrl || "").toLowerCase().includes(".pdf");

              return (
                <article
                  key={notice.id}
                  id={notice.id}
                  className={`group rounded-2xl border bg-card p-5 sm:p-6 shadow-xs hover:border-primary/40 hover:shadow-md transition-all overflow-hidden ${
                    notice.isImportant
                      ? "border-amber-500/40 bg-accent/20 dark:bg-accent/10"
                      : "border-border"
                  }`}
                >
                  {/* Image banner for visual circulars */}
                  {notice.fileUrl && showImageBanner && (
                    <div
                      onClick={() => setPreviewNotice(notice)}
                      className="relative mb-4 -mx-5 -mt-5 sm:-mx-6 sm:-mt-6 h-56 sm:h-72 w-[calc(100%+2.5rem)] sm:w-[calc(100%+3rem)] overflow-hidden border-b border-border bg-muted/30 cursor-pointer group/img"
                    >
                      <Image
                        src={notice.fileUrl}
                        alt={notice.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1200px"
                        className="object-cover transition-transform duration-300 group-hover/img:scale-[1.02]"
                        priority={notice.isImportant}
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background/90 text-foreground text-xs font-semibold shadow-md backdrop-blur-xs">
                          <Eye className="h-3.5 w-3.5" /> Quick Preview
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Header Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      {notice.isImportant && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                          <AlertTriangle className="h-3 w-3" />
                          Urgent Notice
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary uppercase tracking-wider">
                        <Tag className="h-3 w-3" />
                        {notice.category}
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground font-mono">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
                        {formatDate(notice.date)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleShare(notice)}
                        aria-label="Copy direct link"
                        className="flex min-h-10 min-w-10 sm:min-h-8 sm:min-w-8 items-center justify-center text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-lg hover:bg-muted cursor-pointer"
                      >
                        {copiedId === notice.id ? (
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-mono">
                            <Check className="h-3 w-3" /> Copied
                          </span>
                        ) : (
                          <Share2 className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <span className="text-[10px] font-mono text-muted-foreground/60 hidden sm:inline">
                        GEC/NOT/{notice.id.slice(-6).toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h2 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                    {notice.title}
                  </h2>

                  {notice.description && (
                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {notice.description}
                    </p>
                  )}

                  {/* Attachment Downloader / Preview Bar */}
                  {notice.fileUrl && (
                    <div className="mt-4 pt-3.5 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Paperclip className="h-3.5 w-3.5 text-primary" />
                        <span>Authorized Digital Attachment Available</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {/* Quick preview button */}
                        <button
                          type="button"
                          onClick={() => setPreviewNotice(notice)}
                          className="inline-flex min-h-11 sm:min-h-9 flex-1 sm:flex-initial items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-border bg-background hover:bg-muted text-foreground transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-primary" />
                          <span>Preview</span>
                        </button>

                        {/* Direct link/download button */}
                        <a
                          href={notice.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="inline-flex min-h-11 sm:min-h-9 flex-1 sm:flex-initial items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-primary bg-primary text-primary-foreground hover:opacity-90 transition-all shadow-xs shrink-0 cursor-pointer"
                        >
                          {isPdf ? (
                            <>
                              <FileText className="h-3.5 w-3.5" />
                              <span>Download PDF</span>
                              <Download className="h-3 w-3 opacity-80" />
                            </>
                          ) : (
                            <>
                              <Download className="h-3.5 w-3.5" />
                              <span>Download</span>
                            </>
                          )}
                        </a>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </main>

      {/* ── 3. In-App Document Preview Modal ── */}
      {previewNotice && previewNotice.fileUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-background/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl h-[90dvh] sm:h-[85vh] rounded-2xl border border-border bg-card shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-border bg-muted/40">
              <div className="min-w-0 pr-2">
                <h3 className="font-bold text-sm text-foreground truncate">
                  {previewNotice.title}
                </h3>
                <p className="text-[11px] text-muted-foreground font-mono">
                  {formatDate(previewNotice.date)} • {previewNotice.category}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewNotice.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-10 sm:min-h-8 px-2.5 py-1.5 rounded-lg border border-border bg-background hover:text-primary transition-colors text-xs font-semibold inline-flex items-center gap-1"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Open Original</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewNotice(null)}
                  aria-label="Close preview"
                  className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-border bg-background hover:bg-muted text-foreground transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Modal Viewport */}
            <div className="flex-1 bg-muted/10 overflow-auto p-3 sm:p-4 flex flex-col items-center justify-center gap-3">
              {isImageFile(previewNotice.fileUrl, previewNotice.fileType) ? (
                <div className="relative w-full h-full max-h-[75vh]">
                  <Image
                    src={previewNotice.fileUrl}
                    alt={previewNotice.title}
                    fill
                    className="object-contain"
                  />
                </div>
              ) : (
                <>
                  <iframe
                    src={previewNotice.fileUrl}
                    title={previewNotice.title}
                    className="w-full flex-1 rounded-xl border border-border bg-background"
                  />
                  <a
                    href={previewNotice.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sm:hidden inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open Full PDF in Browser</span>
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}