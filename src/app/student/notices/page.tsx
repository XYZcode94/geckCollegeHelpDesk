"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Bell,
  Search,
  Pin,
  Calendar,
  User,
  Paperclip,
  ExternalLink,
  Loader2,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

interface NoticeItem {
  id: string;
  title: string;
  content: string;
  category: string;
  isImportant: boolean;
  attachmentUrl?: string | null;
  fileType?: string | null;
  publishedAt: string;
  author?: {
    fullName: string;
    designation: string;
    role: string;
  } | null;
}

const CATEGORIES = ["ALL", "Academics", "Examinations", "Events", "Placement", "Administrative"];

export default function StudentNoticesPage() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/notices?category=${categoryFilter}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setNotices(data.data || data.notices || []);
      }
    } catch (err) {
      console.error("Failed to load circulars:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, [categoryFilter]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return notices.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        (n.content || "").toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q)
    );
  }, [notices, query]);

  return (
    <div className="min-h-screen bg-background text-foreground py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6 pb-20">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 min-h-10 text-xs font-semibold text-muted-foreground hover:text-foreground mb-2 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Dashboard</span>
            </Link>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-primary/10 text-primary border border-primary/20 uppercase">
                Official Gazette
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground mt-1">
              Campus Circulars & Notices
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">
              Official administrative notifications, examination schedules, and institutional announcements
            </p>
          </div>

          <button
            type="button"
            onClick={fetchNotices}
            disabled={loading}
            className="min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-border bg-muted/60 text-xs font-bold text-foreground hover:bg-muted transition cursor-pointer shadow-xs disabled:opacity-50 self-start sm:self-center shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-primary ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search circulars by keyword..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-card text-base sm:text-xs font-medium text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary shadow-inner"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto p-1 rounded-2xl bg-card border border-border text-xs">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-10 sm:min-h-8 px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition cursor-pointer ${
                categoryFilter === cat
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Notices Grid */}
      {loading ? (
        <div className="py-24 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
          Loading official notices...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 border border-dashed border-border rounded-3xl bg-card/40 text-center space-y-2">
          <Bell className="h-8 w-8 text-muted-foreground mx-auto" />
          <h3 className="text-sm font-bold text-foreground">No Circulars on File</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            There are no announcements matching your current category or search criteria.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((notice) => (
            <div
              key={notice.id}
              className={`rounded-3xl border bg-card p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-4 hover:border-primary/40 transition cursor-pointer ${
                notice.isImportant ? "border-amber-500/30 bg-amber-500/5" : "border-border"
              }`}
              onClick={() => setSelectedNotice(notice)}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {notice.isImportant && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase font-mono bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                        <Pin className="h-2.5 w-2.5" />
                        Priority
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md text-[9px] font-mono uppercase bg-muted text-muted-foreground border border-border">
                      {notice.category}
                    </span>
                  </div>
                  <span
                    className="text-[10px] font-mono text-muted-foreground flex items-center gap-1"
                    suppressHydrationWarning
                  >
                    <Calendar className="h-3 w-3" />
                    {new Date(notice.publishedAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-foreground leading-snug line-clamp-2">
                  {notice.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                  {notice.content}
                </p>
              </div>

              <div className="pt-3 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <User className="h-3 w-3 text-primary" />
                  {notice.author?.fullName || "Office of the Registrar"}
                </span>

                {notice.attachmentUrl && (
                  <span className="flex items-center gap-1 font-mono text-primary font-bold">
                    <Paperclip className="h-3 w-3" />
                    Attachment
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4">
          <div className="w-full max-w-2xl rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-2xl space-y-5 max-h-[90dvh] overflow-y-auto overscroll-contain">
            <div className="space-y-2 border-b border-border pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-primary/10 text-primary border border-primary/20">
                  {selectedNotice.category}
                </span>
                <span
                  className="text-xs font-mono text-muted-foreground flex items-center gap-1"
                  suppressHydrationWarning
                >
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(selectedNotice.publishedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-foreground">
                {selectedNotice.title}
              </h2>

              <div className="text-xs text-muted-foreground flex items-center gap-1.5 font-mono">
                <User className="h-3.5 w-3.5 text-primary" />
                <span>Issued by: {selectedNotice.author?.fullName || "Office of the Registrar"}</span>
                {selectedNotice.author?.designation && (
                  <span>({selectedNotice.author.designation})</span>
                )}
              </div>
            </div>

            <div className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">
              {selectedNotice.content}
            </div>

            {selectedNotice.attachmentUrl && (
              <div className="p-3.5 rounded-2xl border border-border bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-foreground font-semibold">
                  <Paperclip className="h-4 w-4 text-primary shrink-0" />
                  <span>Official Attached Gazette Document</span>
                </div>
                <a
                  href={selectedNotice.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-10 sm:min-h-8 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition shrink-0"
                >
                  <span>Download</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}

            <div className="pt-2 border-t border-border flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedNotice(null)}
                className="w-full sm:w-auto min-h-11 sm:min-h-9 px-4 py-2 rounded-xl border border-border bg-muted hover:bg-muted/80 text-xs font-bold text-foreground transition cursor-pointer"
              >
                Close Circular
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}