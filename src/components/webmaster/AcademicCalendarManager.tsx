"use client";

import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  CalendarDays,
  CheckCircle2,
  Edit2,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import type {
  AcademicCalendarRecord,
} from "@/types/academic-calendar";

interface CalendarEventForm {
  dateLabel: string;
  nameHindi: string;
  nameEnglish: string;
  month: string;
  isVacation: boolean;
  category: string;
  isFeatured: boolean;
  featuredOrder: string;
}

interface CalendarForm {
  calendarYear: string;
  title: string;
  sourceLabel: string;
  pdfUrl: string;
  pdfName: string;
  pdfVerified: boolean;
  isVerified: boolean;
  events: CalendarEventForm[];
}

interface ManagerResponse {
  success: boolean;
  message?: string;
  calendars: AcademicCalendarRecord[];
}

const EMPTY_EVENT: CalendarEventForm = {
  dateLabel: "",
  nameHindi: "",
  nameEnglish: "",
  month: "",
  isVacation: false,
  category: "",
  isFeatured: false,
  featuredOrder: "",
};

const EMPTY_FORM: CalendarForm = {
  calendarYear: String(new Date().getFullYear()),
  title: "",
  sourceLabel: "",
  pdfUrl: "",
  pdfName: "",
  pdfVerified: false,
  isVerified: false,
  events: [],
};

function toForm(calendar: AcademicCalendarRecord): CalendarForm {
  return {
    calendarYear: String(calendar.calendarYear),
    title: calendar.title,
    sourceLabel: calendar.sourceLabel || "",
    pdfUrl: calendar.pdfUrl || "",
    pdfName: calendar.pdfName || "",
    pdfVerified: calendar.pdfVerified,
    isVerified: calendar.isVerified,
    events: calendar.events.map((event) => ({
      dateLabel: event.dateLabel,
      nameHindi: event.nameHindi,
      nameEnglish: event.nameEnglish,
      month: event.month,
      isVacation: event.isVacation,
      category: event.category || "",
      isFeatured: event.isFeatured,
      featuredOrder: event.featuredOrder ? String(event.featuredOrder) : "",
    })),
  };
}


export default function AcademicCalendarManager() {
  const confirm = useConfirm();
  const router = useRouter();
  const [calendars, setCalendars] = useState<AcademicCalendarRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<AcademicCalendarRecord | null>(null);
  const [form, setForm] = useState<CalendarForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCalendars = useCallback(async (signal?: AbortSignal) => {
    const response = await fetch("/api/staff/webmaster/academic-calendar", {
      cache: "no-store",
      signal,
    });
    const data = (await response.json()) as ManagerResponse;
    if (response.status === 401 || response.status === 403) {
      router.push("/staff/login?redirect=/staff/webmaster/academic-calendar");
      throw new Error(data.message || "You are not authorized to manage academic calendars.");
    }
    if (!response.ok || !data.success || !Array.isArray(data.calendars)) {
      throw new Error(data.message || "Unable to load academic calendars.");
    }
    return data.calendars;
  }, [router]);

  const loadCalendars = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCalendars(await fetchCalendars());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load academic calendars.");
    } finally {
      setLoading(false);
    }
  }, [fetchCalendars]);

  useEffect(() => {
    const controller = new AbortController();
    fetchCalendars(controller.signal)
      .then(setCalendars)
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.name === "AbortError") return;
        setError(loadError instanceof Error ? loadError.message : "Unable to load academic calendars.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [fetchCalendars]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, calendarYear: String(new Date().getFullYear()), events: [] });
    setError(null);
    setEditorOpen(true);
  };

  const openEdit = (calendar: AcademicCalendarRecord) => {
    setEditing(calendar);
    setForm(toForm(calendar));
    setError(null);
    setEditorOpen(true);
  };

  const updateForm = <K extends keyof CalendarForm>(key: K, value: CalendarForm[K]) => {
    setForm((current) => ({ ...current, [key]: value, isVerified: false }));
  };

  const updateEvent = <K extends keyof CalendarEventForm>(
    index: number,
    key: K,
    value: CalendarEventForm[K]
  ) => {
    setForm((current) => ({
      ...current,
      isVerified: false,
      events: current.events.map((event, eventIndex) =>
        eventIndex === index ? { ...event, [key]: value } : event
      ),
    }));
  };

  const uploadPdf = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", "academic-calendar");
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok || !data.success || !data.url) {
        throw new Error(data.message || "PDF upload failed.");
      }
      setForm((current) => ({
        ...current,
        pdfUrl: data.url,
        pdfName: file.name,
        pdfVerified: false,
      }));
    } catch (uploadError: unknown) {
      setError(uploadError instanceof Error ? uploadError.message : "PDF upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const saveCalendar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        calendarYear: Number(form.calendarYear),
        sourceLabel: form.sourceLabel.trim() || null,
        pdfUrl: form.pdfUrl.trim() || null,
        pdfName: form.pdfName.trim() || null,
        events: form.events.map((calendarEvent) => ({
          ...calendarEvent,
          category: calendarEvent.category.trim() || null,
          featuredOrder: calendarEvent.isFeatured && calendarEvent.featuredOrder
            ? Number(calendarEvent.featuredOrder)
            : null,
        })),
      };
      const url = editing
        ? `/api/staff/webmaster/academic-calendar?id=${encodeURIComponent(editing.id)}`
        : "/api/staff/webmaster/academic-calendar";
      const response = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save academic calendar.");
      }
      setEditorOpen(false);
      await loadCalendars();
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "Failed to save academic calendar.");
    } finally {
      setSaving(false);
    }
  };

  const setState = async (
    calendar: AcademicCalendarRecord,
    action: "publish" | "unpublish" | "archive" | "restore"
  ) => {
    setError(null);
    try {
      const response = await fetch(
        `/api/staff/webmaster/academic-calendar?id=${encodeURIComponent(calendar.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update academic calendar state.");
      }
      await loadCalendars();
    } catch (stateError: unknown) {
      setError(stateError instanceof Error ? stateError.message : "Failed to update academic calendar state.");
    }
  };

  const deleteCalendar = async (calendar: AcademicCalendarRecord) => {
    const ok = await confirm({
      title: "Delete academic calendar?",
      description: `Delete the ${calendar.calendarYear} academic calendar?`,
      confirmLabel: "Delete Calendar",
      variant: "danger",
    });
    if (!ok) return;
    setError(null);
    try {
      const response = await fetch(
        `/api/staff/webmaster/academic-calendar?id=${encodeURIComponent(calendar.id)}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete academic calendar.");
      }
      setCalendars((current) => current.filter(({ id }) => id !== calendar.id));
    } catch (deleteError: unknown) {
      setError(deleteError instanceof Error ? deleteError.message : "Failed to delete academic calendar.");
    }
  };

  const moveEvent = (index: number, offset: -1 | 1) => {
    const target = index + offset;
    if (target < 0 || target >= form.events.length) return;
    setForm((current) => {
      const events = [...current.events];
      [events[index], events[target]] = [events[target], events[index]];
      return { ...current, events, isVerified: false };
    });
  };

  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <CalendarDays className="h-4 w-4" /> Webmaster / Academics
            </p>
            <h1 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">Academic Calendar &amp; Holidays</h1>
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
              Manage annual holiday lists, verified source PDFs, publication, and archival. Existing holiday dates remain text labels, including ranges.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 shrink-0"
          >
            <Plus className="h-4 w-4" /> Add calendar
          </button>
        </header>

        {error && (
          <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading academic calendars
            </div>
          ) : calendars.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border py-12 text-center">
              <CalendarDays className="mx-auto h-8 w-8 text-muted-foreground/50" />
              <p className="mt-2 font-semibold">No academic calendars</p>
              <p className="mt-1 text-sm text-muted-foreground">Add an institutionally confirmed annual holiday list.</p>
            </div>
          ) : (
            <>
              {/* Mobile Calendar Cards */}
              <div className="md:hidden space-y-3">
                {calendars.map((calendar) => {
                  const archived = Boolean(calendar.archivedAt);
                  return (
                    <div key={calendar.id} className="rounded-xl border border-border bg-background p-4 space-y-3 text-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold break-words">{calendar.calendarYear} · {calendar.title}</div>
                          {calendar.sourceLabel && (
                            <div className="mt-0.5 text-xs text-muted-foreground">{calendar.sourceLabel}</div>
                          )}
                        </div>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shrink-0 ${
                          archived
                            ? "bg-muted text-muted-foreground"
                            : calendar.isPublished
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        }`}>
                          {archived ? <Archive className="h-3.5 w-3.5" /> : calendar.isPublished ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                          {archived ? "Archived" : calendar.isPublished ? "Published" : "Draft"}
                        </span>
                      </div>
                      <div className="text-xs space-y-1">
                        <div>{calendar.events.length} holiday event{calendar.events.length === 1 ? "" : "s"}</div>
                        {calendar.pdfUrl ? (
                          <a href={calendar.pdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                            {calendar.pdfName || "Open verified PDF"} <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <div className="text-muted-foreground">No verified PDF attached</div>
                        )}
                        {!calendar.isVerified && (
                          <div className="text-amber-700 dark:text-amber-400">Content unverified</div>
                        )}
                        {calendar.pdfUrl && !calendar.pdfVerified && (
                          <div className="text-amber-700 dark:text-amber-400">PDF unverified</div>
                        )}
                      </div>
                      <div className="flex flex-wrap justify-end gap-1.5 pt-2 border-t border-border">
                        <button type="button" onClick={() => openEdit(calendar)} aria-label="Edit calendar" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        {archived ? (
                          <button type="button" onClick={() => void setState(calendar, "restore")} aria-label="Restore calendar" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground">
                            <RotateCcw className="h-4 w-4" />
                          </button>
                        ) : calendar.isPublished ? (
                          <button type="button" onClick={() => void setState(calendar, "unpublish")} aria-label="Unpublish calendar" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground">
                            <XCircle className="h-4 w-4" />
                          </button>
                        ) : (
                          <>
                            <button type="button" onClick={() => void setState(calendar, "publish")} aria-label="Publish calendar" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground">
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                            <button type="button" onClick={() => void setState(calendar, "archive")} aria-label="Archive calendar" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground">
                              <Archive className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        {!calendar.isPublished && (
                          <button type="button" onClick={() => void deleteCalendar(calendar)} aria-label="Delete calendar" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Year / Calendar</th>
                    <th className="px-4 py-3">Events / PDF</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {calendars.map((calendar) => {
                    const archived = Boolean(calendar.archivedAt);
                    return (
                      <tr key={calendar.id} className="transition-colors hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <div className="font-semibold">{calendar.calendarYear} · {calendar.title}</div>
                          {calendar.sourceLabel && (
                            <div className="mt-0.5 text-xs text-muted-foreground">{calendar.sourceLabel}</div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div>{calendar.events.length} holiday event{calendar.events.length === 1 ? "" : "s"}</div>
                          {calendar.pdfUrl ? (
                            <a href={calendar.pdfUrl} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-xs text-primary hover:underline">
                              {calendar.pdfName || "Open verified PDF"} <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <div className="mt-0.5 text-xs text-muted-foreground">No verified PDF attached</div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            archived
                              ? "bg-muted text-muted-foreground"
                              : calendar.isPublished
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                          }`}>
                            {archived ? <Archive className="h-3.5 w-3.5" /> : calendar.isPublished ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                            {archived ? "Archived" : calendar.isPublished ? "Published" : "Draft"}
                          </span>
                          {!calendar.isVerified && (
                            <div className="mt-1 text-xs text-amber-700 dark:text-amber-400">Content unverified</div>
                          )}
                          {calendar.pdfUrl && !calendar.pdfVerified && (
                            <div className="mt-1 text-xs text-amber-700 dark:text-amber-400">PDF unverified</div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            <button type="button" onClick={() => openEdit(calendar)} aria-label="Edit calendar" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
                              <Edit2 className="h-4 w-4" />
                            </button>
                            {archived ? (
                              <button type="button" onClick={() => void setState(calendar, "restore")} aria-label="Restore calendar" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
                                <RotateCcw className="h-4 w-4" />
                              </button>
                            ) : calendar.isPublished ? (
                              <button type="button" onClick={() => void setState(calendar, "unpublish")} aria-label="Unpublish calendar" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
                                <XCircle className="h-4 w-4" />
                              </button>
                            ) : (
                              <>
                                <button type="button" onClick={() => void setState(calendar, "publish")} aria-label="Publish calendar" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
                                  <CheckCircle2 className="h-4 w-4" />
                                </button>
                                <button type="button" onClick={() => void setState(calendar, "archive")} aria-label="Archive calendar" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
                                  <Archive className="h-4 w-4" />
                                </button>
                              </>
                            )}
                            {!calendar.isPublished && (
                              <button type="button" onClick={() => void deleteCalendar(calendar)} aria-label="Delete calendar" className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            </>
          )}
        </section>
      </div>

      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4">
          <form onSubmit={(event) => void saveCalendar(event)} className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl border border-border bg-card shadow-2xl sm:rounded-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 sm:px-5 py-4 shrink-0">
              <div className="min-w-0">
                <h2 className="font-serif text-lg font-bold truncate">{editing ? "Edit academic calendar" : "Add academic calendar"}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">Saving edits unpublishes the calendar until reviewed and republished.</p>
              </div>
              <button type="button" onClick={() => setEditorOpen(false)} aria-label="Close editor" className="h-10 w-10 sm:h-auto sm:w-auto sm:p-2 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted shrink-0">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 overflow-y-auto overscroll-contain p-4 sm:p-5 sm:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                Calendar year
                <input required type="number" inputMode="numeric" min={1900} max={2200} value={form.calendarYear} onChange={(event) => updateForm("calendarYear", event.target.value)} className="w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-base sm:text-sm" />
              </label>
              <label className="space-y-1 text-sm font-medium">
                Display title
                <input required maxLength={180} value={form.title} onChange={(event) => updateForm("title", event.target.value)} className="w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-base sm:text-sm" />
              </label>
              <label className="space-y-1 text-sm font-medium sm:col-span-2">
                Source label
                <input maxLength={180} value={form.sourceLabel} onChange={(event) => updateForm("sourceLabel", event.target.value)} placeholder="Optional official source name" className="w-full rounded-lg border border-border bg-background px-3 py-2" />
              </label>

              <section className="space-y-3 sm:col-span-2">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold">Holiday events</h3>
                    <p className="text-xs text-muted-foreground">Enter only dates and descriptions from an approved calendar; date ranges are preserved as text.</p>
                  </div>
                  <button type="button" onClick={() => setForm((current) => ({ ...current, isVerified: false, events: [...current.events, { ...EMPTY_EVENT }] }))} className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted">
                    <Plus className="h-3.5 w-3.5" /> Add event
                  </button>
                </div>
                {form.events.map((calendarEvent, index) => (
                  <div key={index} className="space-y-3 rounded-xl border border-border bg-muted/10 p-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="space-y-1 text-xs font-medium">
                        Date label
                        <input required maxLength={120} value={calendarEvent.dateLabel} onChange={(event) => updateEvent(index, "dateLabel", event.target.value)} placeholder="Use the official text, including ranges" className="w-full rounded-lg border border-border bg-background px-2 py-2" />
                      </label>
                      <label className="space-y-1 text-xs font-medium">
                        Month
                        <input required maxLength={40} value={calendarEvent.month} onChange={(event) => updateEvent(index, "month", event.target.value)} className="w-full rounded-lg border border-border bg-background px-2 py-2" />
                      </label>
                      <label className="space-y-1 text-xs font-medium">
                        Hindi name
                        <input required maxLength={240} value={calendarEvent.nameHindi} onChange={(event) => updateEvent(index, "nameHindi", event.target.value)} className="w-full rounded-lg border border-border bg-background px-2 py-2" />
                      </label>
                      <label className="space-y-1 text-xs font-medium">
                        English name
                        <input required maxLength={240} value={calendarEvent.nameEnglish} onChange={(event) => updateEvent(index, "nameEnglish", event.target.value)} className="w-full rounded-lg border border-border bg-background px-2 py-2" />
                      </label>
                      <label className="space-y-1 text-xs font-medium">
                        Category
                        <input maxLength={80} value={calendarEvent.category} onChange={(event) => updateEvent(index, "category", event.target.value)} placeholder="Optional" className="w-full rounded-lg border border-border bg-background px-2 py-2" />
                      </label>
                      <label className="space-y-1 text-xs font-medium">
                        Featured order
                        <input type="number" min={1} max={250} disabled={!calendarEvent.isFeatured} value={calendarEvent.featuredOrder} onChange={(event) => updateEvent(index, "featuredOrder", event.target.value)} placeholder="Optional" className="w-full rounded-lg border border-border bg-background px-2 py-2 disabled:opacity-50" />
                      </label>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-4">
                        <label className="flex items-center gap-2 text-xs font-medium">
                          <input type="checkbox" checked={calendarEvent.isVacation} onChange={(event) => updateEvent(index, "isVacation", event.target.checked)} />
                          Vacation
                        </label>
                        <label className="flex items-center gap-2 text-xs font-medium">
                          <input
                            type="checkbox"
                            checked={calendarEvent.isFeatured}
                            onChange={(event) => {
                              const checked = event.target.checked;
                              setForm((current) => ({
                                ...current,
                                isVerified: false,
                                events: current.events.map((item, eventIndex) =>
                                  eventIndex === index
                                    ? { ...item, isFeatured: checked, featuredOrder: checked ? String(index + 1) : "" }
                                    : item
                                ),
                              }));
                            }}
                          />
                          Show on summary card
                        </label>
                      </div>
                      <div className="flex gap-1">
                        <button type="button" disabled={index === 0} onClick={() => moveEvent(index, -1)} className="rounded-md border border-border px-2 py-1 text-xs disabled:opacity-40" aria-label="Move event up">↑</button>
                        <button type="button" disabled={index === form.events.length - 1} onClick={() => moveEvent(index, 1)} className="rounded-md border border-border px-2 py-1 text-xs disabled:opacity-40" aria-label="Move event down">↓</button>
                        <button type="button" onClick={() => setForm((current) => ({ ...current, isVerified: false, events: current.events.filter((_, eventIndex) => eventIndex !== index) }))} className="rounded-md px-2 py-1 text-xs font-semibold text-destructive hover:bg-destructive/10">Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
                {form.events.length === 0 && (
                  <p className="rounded-xl border border-dashed border-border py-6 text-center text-xs text-muted-foreground">No events entered.</p>
                )}
              </section>

              <section className="space-y-3 sm:col-span-2">
                <div className="space-y-1 text-sm font-medium">
                  Official PDF (optional)
                  <input type="file" accept="application/pdf,.pdf" onChange={(event) => void uploadPdf(event)} disabled={uploading} className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5" />
                </div>
                {uploading && <p className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading PDF</p>}
                <label className="space-y-1 text-sm font-medium">
                  Or PDF URL
                  <input value={form.pdfUrl.startsWith("/") ? "" : form.pdfUrl} onChange={(event) => {
                    setForm((current) => ({
                      ...current,
                      pdfUrl: event.target.value,
                      pdfName: "",
                      pdfVerified: false,
                    }));
                  }} placeholder="https://.../calendar.pdf" className="w-full rounded-lg border border-border bg-background px-3 py-2" />
                </label>
                {form.pdfUrl && (
                  <p className="text-xs text-muted-foreground">
                    Current file: <a href={form.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">{form.pdfName || form.pdfUrl}</a>
                    <button type="button" onClick={() => setForm((current) => ({ ...current, pdfUrl: "", pdfName: "", pdfVerified: false }))} className="ml-3 font-semibold text-destructive hover:underline">Remove PDF</button>
                  </p>
                )}
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" checked={form.pdfVerified} disabled={!form.pdfUrl} onChange={(event) => setForm((current) => ({ ...current, pdfVerified: event.target.checked }))} className="mt-1" />
                  <span>I verified this PDF matches the calendar details.</span>
                </label>
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" checked={form.isVerified} onChange={(event) => setForm((current) => ({ ...current, isVerified: event.target.checked }))} className="mt-1" />
                  <span>I verified the calendar content against the official source.</span>
                </label>
              </section>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-border px-4 sm:px-5 py-4 shrink-0">
              <button type="button" onClick={() => setEditorOpen(false)} className="w-full sm:w-auto min-h-11 sm:min-h-0 rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:bg-muted">Cancel</button>
              <button type="submit" disabled={saving || uploading} className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                {saving ? "Saving…" : "Save calendar"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
