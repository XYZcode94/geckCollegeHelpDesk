"use client";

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
        setNotices(json.data);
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
    if (!confirm("Are you sure you want to delete this notice?")) return;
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
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Official Circulars & Notice Broadcast
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Publish, edit, and remove campus circulars visible on public portals
          </p>
        </div>

        <button
          onClick={fetchNotices}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-semibold hover:bg-muted transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Publish Form */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <PlusCircle className="h-4 w-4 text-indigo-600" />
            Publish Official Circular
          </h2>

          <form onSubmit={handlePublish} className="space-y-3.5 text-xs">
            <div>
              <label className="font-semibold text-muted-foreground block mb-1">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. End Semester Examination Circular"
                className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="font-semibold text-muted-foreground block mb-1">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600"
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
                className="w-full p-3 rounded-xl border border-border bg-background outline-none focus:border-indigo-600 resize-none"
              />
            </div>

            <label className="flex items-center gap-2 p-2 rounded-xl border border-border bg-muted/30 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isImportant}
                onChange={(e) => setForm({ ...form, isImportant: e.target.checked })}
                className="h-4 w-4 rounded"
              />
              <span className="font-medium text-foreground">Mark as Urgent Advisory</span>
            </label>

            <button
              type="submit"
              disabled={publishing}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm transition disabled:opacity-50"
            >
              {publishing ? "Broadcasting..." : "Broadcast Notice"}
            </button>
          </form>
        </div>

        {/* Live Notices List */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <BellRing className="h-4 w-4 text-indigo-600" />
            Active Notice Board ({notices.length})
          </h2>

          {loading ? (
            <div className="py-24 text-center text-xs text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
              Loading notices...
            </div>
          ) : notices.length === 0 ? (
            <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
              No active circulars on record.
            </div>
          ) : (
            <div className="space-y-3">
              {notices.map((n) => (
                <div
                  key={n.id}
                  className="p-4 rounded-xl border border-border bg-background flex items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {n.isImportant && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                          <AlertTriangle className="h-3 w-3" /> Priority
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-muted text-muted-foreground">
                        {n.category}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(n.date).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-foreground truncate">{n.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{n.description}</p>
                  </div>

                  <button
                    onClick={() => handleDelete(n.id)}
                    disabled={deletingId === n.id}
                    className="p-2 rounded-lg border border-border hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition"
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