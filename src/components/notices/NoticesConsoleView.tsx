"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/ToastProvider";
import { NoticeComposerModal } from "@/components/notices/NoticeComposerModal";
import {
  BellRing,
  Pin,
  Search,
  Plus,
  Edit2,
  Trash2,
  Paperclip,
  CheckCircle2,
  Eye,
  Calendar,
  Layers,
  Users,
} from "lucide-react";
import type { CampusNoticeItem, NoticeMetrics, NoticeCategory } from "@/types/notices";

interface Props {
  initialMetrics: NoticeMetrics;
  initialNotices: CampusNoticeItem[];
}

export function NoticesConsoleView({ initialMetrics, initialNotices }: Props) {
  const confirm = useConfirm();
  const toast = useToast();
  const [metrics, setMetrics] = useState<NoticeMetrics>(initialMetrics);
  const [notices, setNotices] = useState<CampusNoticeItem[]>(initialNotices);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const [composerOpen, setComposerOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<CampusNoticeItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleSavedNotice = (savedNotice: CampusNoticeItem, isEdit: boolean) => {
    if (isEdit) {
      setNotices((prev) =>
        prev.map((n) => (n.id === savedNotice.id ? savedNotice : n))
      );
    } else {
      setNotices((prev) => [savedNotice, ...prev]);
      setMetrics((prev) => ({
        ...prev,
        totalNotices: prev.totalNotices + 1,
        activeNotices: prev.activeNotices + 1,
        pinnedNotices: savedNotice.isPinned
          ? prev.pinnedNotices + 1
          : prev.pinnedNotices,
      }));
    }
  };

  const handleDeleteNotice = async (noticeId: string, title: string) => {
    const ok = await confirm({
      title: "Delete notice circular?",
      description: `Delete circular "${title}"? This will purge edge cache immediately.`,
      confirmLabel: "Delete Notice",
      variant: "danger",
    });
    if (!ok) {
      return;
    }

    setDeletingId(noticeId);

    try {
      await fetcher<{ success: boolean; message: string }>(
        `/api/staff/notices/${noticeId}`,
        { method: "DELETE" }
      );

      setNotices((prev) => prev.filter((n) => n.id !== noticeId));
      setMetrics((prev) => ({
        ...prev,
        totalNotices: Math.max(0, prev.totalNotices - 1),
        activeNotices: Math.max(0, prev.activeNotices - 1),
      }));
      toast.success(`Deleted circular "${title}".`);
    } catch (err: any) {
      toast.error(err.message || "Failed to delete notice.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredNotices = notices.filter((n) => {
    const matchesCategory =
      selectedCategory === "ALL" ? true : n.category === selectedCategory;

    const q = searchQuery.toLowerCase();
    const matchesSearch =
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      n.category.toLowerCase().includes(q);

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Metric Counters */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
            <BellRing className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Total Circulars Published
            </span>
            <p className="text-2xl font-black text-slate-900">{metrics.totalNotices}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Active Broadcasts
            </span>
            <p className="text-2xl font-black text-emerald-600">{metrics.activeNotices}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
            <Pin className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Pinned High Priority
            </span>
            <p className="text-2xl font-black text-rose-600">{metrics.pinnedNotices}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Academic & Exam Directives
            </span>
            <p className="text-2xl font-black text-indigo-600">{metrics.academicNotices}</p>
          </div>
        </div>
      </div>

      {/* Control Strip */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 border-b border-slate-200 pb-4">
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search circulars, directives, exams..."
              className="w-full h-11 sm:h-10 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-11 sm:h-10 px-3 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="ALL">All Categories</option>
            <option value="ACADEMIC">ACADEMIC</option>
            <option value="EXAMINATION">EXAMINATION</option>
            <option value="ADMISSION">ADMISSION</option>
            <option value="HOSTEL">HOSTEL</option>
            <option value="SCHOLARSHIP">SCHOLARSHIP</option>
            <option value="PLACEMENT">PLACEMENT</option>
            <option value="GENERAL">GENERAL</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingNotice(null);
            setComposerOpen(true);
          }}
          className="w-full sm:w-auto justify-center h-11 sm:h-10 px-4 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Create Campus Notice</span>
        </button>
      </div>

      {/* Mobile Notices Cards */}
      <div className="md:hidden space-y-3">
        {filteredNotices.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-12 px-4 text-center text-slate-400 text-xs shadow-xs">
            No notices found matching query.
          </div>
        ) : (
          filteredNotices.map((notice) => (
            <div key={notice.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {notice.isPinned && (
                    <span className="p-1 rounded bg-rose-50 text-rose-600">
                      <Pin className="h-3 w-3" />
                    </span>
                  )}
                  <span className="font-mono font-bold text-[10px] text-indigo-600">{notice.category}</span>
                  <span className="text-[10px] text-slate-400 font-semibold">· {notice.targetAudience}</span>
                </div>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                    notice.isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-300"
                  }`}
                >
                  {notice.isActive ? "Published" : "Draft"}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 break-words">{notice.title}</h4>
                <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{notice.content}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-3 text-[11px]">
                  <span className="font-mono text-slate-600">
                    {new Date(notice.publishedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  {notice.attachmentUrl && (
                    <a
                      href={notice.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-amber-700 hover:underline"
                    >
                      <Paperclip className="h-3 w-3" />
                      <span className="max-w-[140px] truncate">{notice.attachmentName || "Download"}</span>
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNotice(notice);
                      setComposerOpen(true);
                    }}
                    aria-label="Edit circular"
                    className="h-10 w-10 inline-flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === notice.id}
                    onClick={() => handleDeleteNotice(notice.id, notice.title)}
                    aria-label="Delete circular"
                    className="h-10 w-10 inline-flex items-center justify-center rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Notices Feed Table */}
      <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3.5 px-4">Headline & Summary</th>
                <th className="py-3.5 px-4">Category & Scope</th>
                <th className="py-3.5 px-4">Published On</th>
                <th className="py-3.5 px-4">Attachment</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredNotices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No notices found matching query.
                  </td>
                </tr>
              ) : (
                filteredNotices.map((notice) => (
                  <tr key={notice.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 max-w-md">
                      <div className="flex items-center gap-1.5">
                        {notice.isPinned && (
                          <span className="p-1 rounded bg-rose-50 text-rose-600">
                            <Pin className="h-3 w-3" />
                          </span>
                        )}
                        <h4 className="font-bold text-slate-900 line-clamp-1">
                          {notice.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {notice.content}
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-[10px] text-indigo-600 block">
                        {notice.category}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">
                        {notice.targetAudience}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                      {new Date(notice.publishedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>

                    <td className="py-3.5 px-4">
                      {notice.attachmentUrl ? (
                        <a
                          href={notice.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 hover:underline"
                        >
                          <Paperclip className="h-3 w-3" />
                          <span className="max-w-[120px] truncate">
                            {notice.attachmentName || "Download"}
                          </span>
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-400">—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                          notice.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-300"
                        }`}
                      >
                        {notice.isActive ? "Published" : "Draft"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNotice(notice);
                          setComposerOpen(true);
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                        title="Edit circular"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={deletingId === notice.id}
                        onClick={() => handleDeleteNotice(notice.id, notice.title)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition cursor-pointer disabled:opacity-50"
                        title="Delete circular"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Composer Modal Portal */}
      {composerOpen && (
        <NoticeComposerModal
          noticeToEdit={editingNotice}
          onSuccess={handleSavedNotice}
          onClose={() => {
            setComposerOpen(false);
            setEditingNotice(null);
          }}
        />
      )}
    </div>
  );
}