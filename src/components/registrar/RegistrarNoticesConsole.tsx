"use client";

import React, { useState } from "react";
import {
  FileText,
  Send,
  Trash2,
  Paperclip,
  ExternalLink,
  Calendar,
  AlertCircle,
  Tag,
  CheckCircle2,
} from "lucide-react";

interface NoticeItem {
  id: string;
  title: string;
  category: string;
  content: string;
  targetRole: string;
  fileUrl?: string | null;
  pinned: boolean;
  createdAt: string;
}

interface Props {
  initialNotices: NoticeItem[];
}

export function RegistrarNoticesConsole({ initialNotices }: Props) {
  const [notices, setNotices] = useState<NoticeItem[]>(initialNotices);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Official Gazette");
  const [targetRole, setTargetRole] = useState("ALL");
  const [content, setContent] = useState("");
  const [pinned, setPinned] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/staff/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          targetRole,
          content,
          pinned,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setNotices((prev) => [data.notice, ...prev]);
        setTitle("");
        setContent("");
        setPinned(false);
      }
    } catch (err) {
      console.error("Failed to post official circular:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/staff/notices/${id}`, { method: "DELETE" });
      if (res.ok) {
        setNotices((prev) => prev.filter((n) => n.id !== id));
      }
    } catch (err) {
      console.error("Failed to remove circular:", err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6 text-foreground pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-primary text-[10px] font-mono uppercase tracking-widest font-extrabold mb-1">
              <FileText className="h-3.5 w-3.5" />
              <span>Office of the Registrar</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Official Orders & Administrative Notices
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Publish executive decrees, admission schedules, examination calendars, and gazetted circulars
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono bg-muted p-2.5 rounded-xl border border-border self-start sm:self-auto shrink-0">
            <span>Gazette Archive:</span>
            <strong className="text-foreground">{notices.length} Published</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Gazette Composer */}
        <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <h2 className="text-sm font-bold text-foreground">Publish Official Notification</h2>
            <p className="text-xs text-muted-foreground">
              Posts will be broadcast across all campus feeds and public notice boards.
            </p>
          </div>

          <form onSubmit={handlePublish} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-muted-foreground block mb-1">
                Notification Reference / Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., REG/2026/04: Revised Academic Calendar"
                required
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-muted-foreground block mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="Official Gazette">Official Gazette</option>
                  <option value="Academic Calendar">Academic Calendar</option>
                  <option value="Examinations">Examinations</option>
                  <option value="Admissions">Admissions</option>
                  <option value="Administrative">Administrative</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">
                  Target Audience
                </label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="ALL">All Campus</option>
                  <option value="STUDENTS">Students Only</option>
                  <option value="FACULTY">Faculty Only</option>
                  <option value="STAFF">All Staff</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-semibold text-muted-foreground block mb-1">
                Decree / Notice Content *
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                required
                placeholder="Include official orders, reference numbers, operational guidelines, and relevant dates..."
                className="w-full p-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <label className="flex items-center gap-2.5 min-h-11 p-2.5 rounded-xl border border-border bg-muted/20 cursor-pointer">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="h-4 w-4 rounded border-border text-primary focus:ring-primary shrink-0"
              />
              <span className="text-xs font-semibold text-foreground">
                Pin to Header Ticker & Hero Feed
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 sm:h-10 rounded-xl bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90 transition disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? "Publishing..." : "Issue Gazette Circular"}</span>
            </button>
          </form>
        </div>

        {/* Gazette Ledger */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-foreground">
              Official Archive ({notices.length})
            </h2>
            <span className="text-[11px] font-mono text-muted-foreground">
              Digital Institutional Record
            </span>
          </div>

          <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
            {notices.length === 0 ? (
              <div className="p-12 text-center rounded-2xl border border-border bg-card text-muted-foreground text-xs">
                No official notices published yet.
              </div>
            ) : (
              notices.map((n) => (
                <div
                  key={n.id}
                  className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-3 hover:border-primary/40 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                        <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-extrabold uppercase border border-primary/20">
                          {n.category}
                        </span>
                        {n.pinned && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 font-extrabold uppercase border border-amber-500/20">
                            PINNED
                          </span>
                        )}
                        <span
                          className="text-muted-foreground flex items-center gap-1"
                          suppressHydrationWarning
                        >
                          <Calendar className="h-3 w-3" />
                          {new Date(n.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-foreground break-words">{n.title}</h3>
                    </div>

                    <button
                      type="button"
                      disabled={deletingId === n.id}
                      onClick={() => handleDelete(n.id)}
                      aria-label="Archive or remove circular"
                      className="h-10 w-10 sm:h-auto sm:w-auto sm:p-1.5 inline-flex items-center justify-center rounded-lg border border-border bg-muted/40 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 text-muted-foreground transition cursor-pointer shrink-0"
                      title="Archive / Remove Circular"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {n.content}
                  </p>

                  <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground font-mono">
                    <span>Audience: {n.targetRole}</span>
                    {n.fileUrl && (
                      <a
                        href={n.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Signed Document</span>
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}