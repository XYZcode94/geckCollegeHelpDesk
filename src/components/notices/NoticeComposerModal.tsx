"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import {
  BellRing,
  X,
  AlertCircle,
  CheckCircle2,
  Pin,
  Paperclip,
  Users,
  Calendar,
} from "lucide-react";
import type { CampusNoticeItem, NoticeCategory, TargetAudience } from "@/types/notices";

interface Props {
  noticeToEdit?: CampusNoticeItem | null;
  onSuccess: (savedNotice: CampusNoticeItem, isEdit: boolean) => void;
  onClose: () => void;
}

const CATEGORIES: NoticeCategory[] = [
  "ACADEMIC",
  "EXAMINATION",
  "ADMISSION",
  "HOSTEL",
  "SCHOLARSHIP",
  "SPORTS",
  "PLACEMENT",
  "GENERAL",
];

const AUDIENCES: TargetAudience[] = ["ALL", "STUDENTS", "FACULTY", "STAFF"];

export function NoticeComposerModal({
  noticeToEdit,
  onSuccess,
  onClose,
}: Props) {
  const isEdit = Boolean(noticeToEdit);

  const [title, setTitle] = useState(noticeToEdit?.title || "");
  const [category, setCategory] = useState<NoticeCategory>(
    noticeToEdit?.category || "GENERAL"
  );
  const [targetAudience, setTargetAudience] = useState<TargetAudience>(
    noticeToEdit?.targetAudience || "ALL"
  );
  const [content, setContent] = useState(noticeToEdit?.content || "");
  const [attachmentUrl, setAttachmentUrl] = useState(
    noticeToEdit?.attachmentUrl || ""
  );
  const [attachmentName, setAttachmentName] = useState(
    noticeToEdit?.attachmentName || ""
  );
  const [isPinned, setIsPinned] = useState(noticeToEdit?.isPinned || false);
  const [expiresAt, setExpiresAt] = useState(
    noticeToEdit?.expiresAt ? noticeToEdit.expiresAt.split("T")[0] : ""
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      setError("Notice headline and body content are required.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const endpoint = isEdit
        ? `/api/staff/notices/${noticeToEdit?.id}`
        : "/api/staff/webmaster/notices";

      const method = isEdit ? "PATCH" : "POST";

      const res = await fetcher<{
        success: boolean;
        message: string;
        data: CampusNoticeItem;
      }>(endpoint, {
        method,
        body: JSON.stringify({
          title: title.trim(),
          category,
          targetAudience,
          content: content.trim(),
          attachmentUrl: attachmentUrl.trim() || null,
          attachmentName: attachmentName.trim() || null,
          isPinned,
          expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
        }),
      });

      onSuccess(res.data, isEdit);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to publish campus notice.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden max-h-[90dvh] flex flex-col">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
              <BellRing className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-extrabold tracking-tight truncate">
                {isEdit ? "Update Campus Bulletin" : "Publish Campus Notice"}
              </h3>
              <p className="text-xs text-slate-400 truncate">
                Official institutional broadcast & portal publication
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="h-10 w-10 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 text-xs overflow-y-auto overscroll-contain">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title Input */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Notice Title / Headline *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Schedule of B.Tech Even Semester End-Term Examinations 2026"
              className="w-full h-11 sm:h-10 px-3.5 rounded-xl border border-slate-300 font-bold text-slate-900 text-base sm:text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category Dropdown */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Notice Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NoticeCategory)}
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 text-base sm:text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Target Audience */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Target Audience *
              </label>
              <select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value as TargetAudience)}
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 text-base sm:text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {AUDIENCES.map((aud) => (
                  <option key={aud} value={aud}>
                    {aud === "ALL" ? "All Campus Members" : `${aud} Only`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Notice Body */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Notice Full Content (Supports Markdown & Lists) *
            </label>
            <textarea
              rows={6}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="State complete details, circular directives, timing guidelines, and instructions..."
              className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 text-base sm:text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono"
            />
          </div>

          {/* Attachment Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Attachment URL (PDF / Doc)
              </label>
              <div className="relative">
                <Paperclip className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="url"
                  value={attachmentUrl}
                  onChange={(e) => setAttachmentUrl(e.target.value)}
                  placeholder="https://cloud.gec.ac.in/notices/..."
                  className="w-full h-11 sm:h-9 pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Display Attachment Label
              </label>
              <input
                type="text"
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                placeholder="e.g. Official_Notification_Signed.pdf"
                className="w-full h-11 sm:h-9 px-3 rounded-lg border border-slate-300 bg-white text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Priority Pin & Expiration Settings */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <label className="flex items-center gap-2.5 min-h-11 sm:min-h-0 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500 shrink-0"
              />
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Pin className="h-3.5 w-3.5 text-amber-600" />
                <span>Pin to Top of Campus Bulletin</span>
              </span>
            </label>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
                Expiration:
              </span>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="flex-1 sm:flex-initial h-11 sm:h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-base sm:text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-3 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-11 sm:min-h-0 px-4 py-2 rounded-xl border border-slate-200 sm:border-transparent text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-11 sm:h-10 px-5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                "Publishing & Revalidating Edge..."
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{isEdit ? "Update Notice" : "Publish & Purge Cache"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}