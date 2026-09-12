"use client";

import React, { useState, useMemo } from "react";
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
  Inbox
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

const CATEGORIES = [
  "ALL",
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
  const urlLower = fileUrl.toLowerCase();
  return (
    urlLower.endsWith(".png") ||
    urlLower.endsWith(".jpg") ||
    urlLower.endsWith(".jpeg") ||
    urlLower.endsWith(".webp") ||
    urlLower.endsWith(".gif")
  );
}

interface Props {
  initialNotices: NoticeItem[];
}

export function NoticesClientView({ initialNotices }: Props) {
  const [notices, setNotices] = useState<NoticeItem[]>(initialNotices);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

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

  const filteredNotices = useMemo(() => {
    return notices.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategory === "ALL" ||
        item.category?.trim().toLowerCase() === selectedCategory.trim().toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [notices, searchQuery, selectedCategory]);

  const urgentCount = useMemo(
    () => notices.filter((n) => n.isImportant).length,
    [notices]
  );

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors duration-300">
      {/* ── 1. Unified Institutional Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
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
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="h-3 w-3" /> {urgentCount} Urgent Action Required
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
                Campus Notices &amp; Administrative Circulars
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                Official regulatory orders, academic calendars, examination hall datesheets, and student recruitment notifications issued by the Office of the Registrar.
              </p>
            </div>

            <button
              onClick={fetchNotices}
              disabled={loading}
              className="inline-flex items-center gap-2 self-start md:self-auto rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs hover:bg-muted transition-colors disabled:opacity-50 cursor-pointer"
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
              className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-muted-foreground/60"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory.toUpperCase() === cat.toUpperCase();
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground border border-transparent"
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
                (notice.fileUrl || "").toLowerCase().endsWith(".pdf");

              return (
                <article
                  key={notice.id}
                  className={`group rounded-2xl border bg-card p-5 sm:p-6 shadow-xs hover:border-primary/40 hover:shadow-md transition-all overflow-hidden ${
                    notice.isImportant
                      ? "border-amber-500/30 bg-amber-500/[0.02]"
                      : "border-border"
                  }`}
                >
                  {/* Image banner for visual circulars */}
                  {notice.fileUrl && showImageBanner && (
                    <div className="relative mb-4 -mx-5 -mt-5 sm:-mx-6 sm:-mt-6 h-56 sm:h-72 w-[calc(100%+2.5rem)] sm:w-[calc(100%+3rem)] overflow-hidden border-b border-border bg-muted/20">
                      <Image
                        src={notice.fileUrl}
                        alt={notice.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1200px"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.01]"
                        priority={notice.isImportant}
                      />
                    </div>
                  )}

                  {/* Header Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      {notice.isImportant && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                          <AlertTriangle className="h-3 w-3" />
                          Urgent Notice
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary uppercase tracking-wider">
                        <Tag className="h-3 w-3" />
                        {notice.category}
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground font-mono" suppressHydrationWarning>
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
                        {notice.date ? new Date(notice.date).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }) : "Recent"}
                      </span>
                    </div>

                    <span className="text-[10px] font-mono text-muted-foreground/60 hidden sm:inline">
                      Official Reference: GEC/NOT/{notice.id.slice(-6).toUpperCase()}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h2 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                    {notice.title}
                  </h2>

                  <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {notice.description}
                  </p>

                  {/* Attachment Downloader */}
                  {notice.fileUrl && (
                    <div className="mt-4 pt-3.5 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Paperclip className="h-3.5 w-3.5 text-primary" />
                        <span>Authorized Digital Attachment Available</span>
                      </div>

                      <a
                        href={notice.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border border-border bg-background hover:border-primary hover:bg-primary hover:text-primary-foreground transition-all shadow-xs shrink-0 cursor-pointer"
                      >
                        {isPdf ? (
                          <>
                            <FileText className="h-4 w-4 text-rose-500 group-hover:text-current" />
                            <span>Download Official Circular (PDF)</span>
                            <Download className="h-3.5 w-3.5 opacity-80" />
                          </>
                        ) : showImageBanner ? (
                          <>
                            <ExternalLink className="h-4 w-4" />
                            <span>View Full Resolution</span>
                          </>
                        ) : (
                          <>
                            <Paperclip className="h-4 w-4" />
                            <span>Download Attachment ({notice.fileType || "DOC"})</span>
                            <Download className="h-3.5 w-3.5 opacity-80" />
                          </>
                        )}
                      </a>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}