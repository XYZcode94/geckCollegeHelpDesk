"use client";

import { useConfirm } from "@/components/ui/ConfirmDialog";
import React, { useEffect, useState } from "react";
import {
  BellRing,
  PlusCircle,
  Trash2,
  FileText,
  Paperclip,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  ExternalLink,
  Calendar,
  Tag,
  AlertTriangle,
} from "lucide-react";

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


export default function RegistrarNoticesPage() {
  const confirm = useConfirm();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Administrative",
    isImportant: false,
  });

  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/registrar/notices");
      const json = await res.json();
      if (res.ok && json.success) {
        setNotices(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load notices:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishing(true);
    setNotification(null);

    try {
      const res = await fetch("/api/staff/registrar/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to publish notice.");
      }

      setNotification({ type: "success", message: "Notice published successfully." });
      setForm({ title: "", description: "", category: "Administrative", isImportant: false });
      fetchNotices();
    } catch (err: any) {
      setNotification({ type: "error", message: err.message || "Error publishing notice." });
    } finally {
      setPublishing(false);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirm({
      title: "Delete notice?",
      description: "Are you sure you want to delete this notice?",
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;
    setDeletingId(id);
    setNotification(null);

    try {
      const res = await fetch(`/api/staff/registrar/notices?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to delete notice.");
      }

      setNotices((prev) => prev.filter((n) => n.id !== id));
      setNotification({ type: "success", message: "Notice removed from board." });
    } catch (err: any) {
      setNotification({ type: "error", message: err.message || "Error deleting notice." });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="w-full min-h-screen bg-background text-foreground p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-primary text-[10px] font-mono uppercase tracking-widest font-extrabold mb-1">
              <FileText className="h-3.5 w-3.5" />
              <span>Office of the Registrar</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Official Circulars & Notice Broadcast
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Publish, edit, and manage campus circulars visible on public and student portals
            </p>
          </div>

          <button
            type="button"
            onClick={fetchNotices}
            disabled={loading}
            className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-muted/60 text-xs font-bold text-foreground hover:bg-muted transition cursor-pointer shadow-xs disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-primary" : ""}`} />
            <span>Refresh Feed</span>
          </button>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Publish Form */}
        <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
          <div>
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <PlusCircle className="h-4 w-4 text-primary" />
              Publish Official Circular
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Broadcast official administrative gazettes directly to campus boards.
            </p>
          </div>

          <form onSubmit={handlePublish} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-muted-foreground block mb-1">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. End Semester Examination Circular"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="font-semibold text-muted-foreground block mb-1">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="Administrative">Administrative</option>
                <option value="Academics">Academics</option>
                <option value="Examinations">Examinations</option>
                <option value="Placement">Placements & Careers</option>
                <option value="Events">Events & Holidays</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-muted-foreground block mb-1">Circular Content *</label>
              <textarea
                rows={4}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Full details, deadlines, and authority instructions..."
                className="w-full p-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <label className="flex items-center gap-2.5 min-h-11 p-2.5 rounded-xl border border-border bg-muted/20 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isImportant}
                onChange={(e) => setForm({ ...form, isImportant: e.target.checked })}
                className="h-4 w-4 rounded border-border text-primary focus:ring-primary shrink-0"
              />
              <span className="font-medium text-foreground">Mark as Urgent Advisory</span>
            </label>

            <button
              type="submit"
              disabled={publishing}
              className="w-full h-11 sm:h-10 rounded-xl bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90 transition disabled:opacity-50 cursor-pointer shadow-xs"
            >
              {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />}
              <span>{publishing ? "Broadcasting..." : "Broadcast Notice"}</span>
            </button>
          </form>
        </div>

        {/* Live Notices List */}
        <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <BellRing className="h-4 w-4 text-primary" />
              Active Notice Board ({notices.length})
            </h2>
            <span className="text-[11px] font-mono text-muted-foreground">Digital Public Board</span>
          </div>

          {loading ? (
            <div className="py-24 text-center text-xs text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
              Loading notices...
            </div>
          ) : notices.length === 0 ? (
            <div className="p-12 border border-dashed border-border rounded-2xl text-center text-xs text-muted-foreground">
              No active circulars on record.
            </div>
          ) : (
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              {notices.map((n) => (
                <div
                  key={n.id}
                  className="p-4 rounded-xl border border-border bg-background flex items-start justify-between gap-3 sm:gap-4 hover:border-primary/40 transition shadow-2xs"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {n.isImportant && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20">
                          <AlertTriangle className="h-3 w-3" /> Priority
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-muted text-muted-foreground border border-border">
                        {n.category}
                      </span>
                      <span
                        className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono"
                        suppressHydrationWarning
                      >
                        <Calendar className="h-3 w-3" />
                        {new Date(n.date).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-foreground break-words sm:truncate">{n.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{n.description}</p>

                    {n.fileUrl && (
                      <div className="pt-1">
                        <a
                          href={n.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline font-mono"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>View Signed Document</span>
                        </a>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(n.id)}
                    disabled={deletingId === n.id}
                    aria-label="Delete notice"
                    className="h-10 w-10 sm:h-auto sm:w-auto sm:p-2 inline-flex items-center justify-center rounded-xl border border-border hover:bg-destructive/10 hover:border-destructive/30 hover:text-destructive text-muted-foreground transition cursor-pointer shrink-0"
                    title="Delete notice"
                  >
                    {deletingId === n.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}