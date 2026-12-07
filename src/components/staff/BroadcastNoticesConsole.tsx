"use client";

import React, { useState } from "react";
import {
  Bell,
  Send,
  Trash2,
  Paperclip,
  ExternalLink,
  Calendar,
  AlertCircle,
  Tag,
} from "lucide-react";

interface NoticeItem {
  id: string;
  title: string;
  category: string;
  content: string;
  fileUrl?: string | null;
  pinned: boolean;
  createdAt: string;
}

interface Props {
  staffName: string;
  staffRole: string;
  department: string;
  initialNotices: NoticeItem[];
}

export function BroadcastNoticesConsole({
  staffName,
  staffRole,
  department,
  initialNotices,
}: Props) {
  const [notices, setNotices] = useState<NoticeItem[]>(initialNotices);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Academics");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleCreateNotice = async (e: React.FormEvent) => {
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
          content,
          department,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setNotices((prev) => [data.notice, ...prev]);
        setTitle("");
        setContent("");
      }
    } catch (err) {
      console.error("Failed to broadcast circular:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNotice = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/staff/notices/${id}`, { method: "DELETE" });
      if (res.ok) {
        setNotices((prev) => prev.filter((n) => n.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete notice:", err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6 text-foreground pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-primary text-[10px] font-mono uppercase tracking-widest font-extrabold mb-1">
              <Bell className="h-3.5 w-3.5 shrink-0" />
              <span>Campus Official Bulletins</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Circular Broadcast & Notices Desk
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Post administrative advisories, exam instructions, and facility notices to the campus portal
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono bg-muted p-2.5 rounded-xl border border-border self-start sm:self-center shrink-0">
            <span>Broadcaster:</span>
            <strong className="text-foreground">{staffName}</strong>
          </div>
        </div>
      </div>

      {/* Grid: Form & List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Notice Composer */}
        <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
          <div>
            <h2 className="text-sm font-bold text-foreground">Draft Campus Notice</h2>
            <p className="text-xs text-muted-foreground">
              Broadcast immediately to the public campus ticker and student portal.
            </p>
          </div>

          <form onSubmit={handleCreateNotice} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-muted-foreground block mb-1">
                Notice Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Campus Maintenance & Power Shutdown Notice"
                required
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="font-semibold text-muted-foreground block mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="Academics">Academics</option>
                <option value="Hostel">Hostel & Amenities</option>
                <option value="Facilities">Estate & Facilities</option>
                <option value="Administration">General Administration</option>
                <option value="Events">Campus Events</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-muted-foreground block mb-1">
                Notice Content *
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                required
                placeholder="Specify venue, affected blocks, schedule, and guidelines..."
                className="w-full p-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 sm:h-10 rounded-xl bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90 transition disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? "Broadcasting..." : "Publish Circular"}</span>
            </button>
          </form>
        </div>

        {/* Active Notices Feed */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-foreground">
              Active Broadcasts ({notices.length})
            </h2>
            <span className="text-[11px] font-mono text-muted-foreground">
              Edge-synced with Portal
            </span>
          </div>

          <div className="space-y-3">
            {notices.length === 0 ? (
              <div className="p-12 text-center rounded-2xl border border-border bg-card text-muted-foreground text-xs">
                No active broadcasts found. Draft a new circular using the panel on the left.
              </div>
            ) : (
              notices.map((n) => (
                <div
                  key={n.id}
                  className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-xs space-y-3 hover:border-primary/40 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                        <span className="px-2 py-0.5 rounded bg-muted text-primary font-extrabold uppercase border border-border">
                          {n.category}
                        </span>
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
                      onClick={() => handleDeleteNotice(n.id)}
                      aria-label="Delete notice"
                      className="h-10 w-10 sm:h-8 sm:w-8 flex items-center justify-center rounded-lg border border-border bg-muted/40 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 text-muted-foreground transition cursor-pointer shrink-0"
                      title="Delete notice"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {n.content}
                  </p>

                  {n.fileUrl && (
                    <a
                      href={n.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-primary hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>View Attached Document</span>
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}