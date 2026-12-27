"use client";

import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  CheckCircle2,
  Edit2,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { ACADEMIC_SEMESTERS } from "@/types/academic-document";
import {
  TIMETABLE_ADMISSION_BATCHES,
  TIMETABLE_ACADEMIC_YEARS,
  TIMETABLE_DAYS,
  type TimetableRecord,
} from "@/types/timetable";

interface DepartmentOption {
  id: string;
  code: string;
  name: string;
}

interface PeriodForm {
  day: string;
  slot: string;
  time: string;
  subject: string;
  code: string;
  faculty: string;
  room: string;
  isLab: boolean;
}

interface TimetableForm {
  branch: string;
  academicYear: string;
  admissionBatch: string;
  semester: string;
  effectiveFrom: string;
  classCoordinator: string;
  roomNo: string;
  pdfUrl: string;
  pdfName: string;
  isVerified: boolean;
  periods: PeriodForm[];
}

interface ManagerResponse {
  success: boolean;
  message?: string;
  timetables: TimetableRecord[];
  departments: DepartmentOption[];
}

const EMPTY_FORM: TimetableForm = {
  branch: "",
  academicYear: TIMETABLE_ACADEMIC_YEARS[0],
  admissionBatch: "",
  semester: "",
  effectiveFrom: "",
  classCoordinator: "",
  roomNo: "",
  pdfUrl: "",
  pdfName: "",
  isVerified: false,
  periods: [],
};

function toForm(timetable: TimetableRecord): TimetableForm {
  return {
    branch: timetable.department.code,
    academicYear: timetable.academicYear,
    admissionBatch: timetable.admissionBatch || "",
    semester: String(timetable.semester),
    effectiveFrom: timetable.effectiveFrom || "",
    classCoordinator: timetable.classCoordinator || "",
    roomNo: timetable.roomNo || "",
    pdfUrl: timetable.pdfUrl || "",
    pdfName: timetable.pdfName || "",
    isVerified: timetable.isVerified,
    periods: timetable.periods.map((period) => ({
      day: period.day,
      slot: String(period.slot),
      time: period.time,
      subject: period.subject,
      code: period.code,
      faculty: period.faculty,
      room: period.room,
      isLab: period.isLab,
    })),
  };
}


export default function TimetableManager() {
  const confirm = useConfirm();
  const router = useRouter();
  const [timetables, setTimetables] = useState<TimetableRecord[]>([]);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<TimetableRecord | null>(null);
  const [form, setForm] = useState<TimetableForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTimetables = useCallback(async (signal?: AbortSignal) => {
    const response = await fetch("/api/staff/webmaster/timetables", { cache: "no-store", signal });
    const data = (await response.json()) as ManagerResponse;
    if (response.status === 401 || response.status === 403) {
      router.push("/staff/login?redirect=/staff/webmaster/timetables");
      throw new Error(data.message || "You are not authorized to manage timetables.");
    }
    if (!response.ok || !data.success || !Array.isArray(data.timetables) || !Array.isArray(data.departments)) {
      throw new Error(data.message || "Unable to load timetables.");
    }
    return data;
  }, [router]);

  const loadTimetables = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTimetables();
      setTimetables(data.timetables);
      setDepartments(data.departments);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load timetables.");
    } finally {
      setLoading(false);
    }
  }, [fetchTimetables]);

  useEffect(() => {
    const controller = new AbortController();
    fetchTimetables(controller.signal)
      .then((data) => {
        setTimetables(data.timetables);
        setDepartments(data.departments);
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.name === "AbortError") return;
        setError(loadError instanceof Error ? loadError.message : "Unable to load timetables.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [fetchTimetables]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, periods: [] });
    setError(null);
    setEditorOpen(true);
  };

  const openEdit = (timetable: TimetableRecord) => {
    setEditing(timetable);
    setForm(toForm(timetable));
    setError(null);
    setEditorOpen(true);
  };

  const updateForm = <K extends keyof TimetableForm>(key: K, value: TimetableForm[K]) => {
    setForm((current) => ({ ...current, [key]: value, isVerified: false }));
  };

  const setVerified = (isVerified: boolean) => {
    setForm((current) => ({ ...current, isVerified }));
  };

  const updatePeriod = <K extends keyof PeriodForm>(index: number, key: K, value: PeriodForm[K]) => {
    setForm((current) => ({
      ...current,
      isVerified: false,
      periods: current.periods.map((period, periodIndex) =>
        periodIndex === index ? { ...period, [key]: value } : period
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
      body.append("folder", "timetables");
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok || !data.success || !data.url) {
        throw new Error(data.message || "PDF upload failed.");
      }
      setForm((current) => ({
        ...current,
        pdfUrl: data.url,
        pdfName: file.name,
        isVerified: false,
      }));
    } catch (uploadError: unknown) {
      setError(uploadError instanceof Error ? uploadError.message : "PDF upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const saveTimetable = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        semester: Number(form.semester),
        admissionBatch: form.admissionBatch || null,
        effectiveFrom: form.effectiveFrom.trim() || null,
        classCoordinator: form.classCoordinator.trim() || null,
        roomNo: form.roomNo.trim() || null,
        pdfUrl: form.pdfUrl.trim() || null,
        pdfName: form.pdfName.trim() || null,
        periods: form.periods.map((period) => ({
          ...period,
          slot: Number(period.slot),
        })),
      };
      const url = editing
        ? `/api/staff/webmaster/timetables?id=${encodeURIComponent(editing.id)}`
        : "/api/staff/webmaster/timetables";
      const response = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save timetable.");
      }
      setEditorOpen(false);
      await loadTimetables();
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "Failed to save timetable.");
    } finally {
      setSaving(false);
    }
  };

  const setState = async (timetable: TimetableRecord, action: "publish" | "unpublish" | "archive" | "restore") => {
    setError(null);
    try {
      const response = await fetch(
        `/api/staff/webmaster/timetables?id=${encodeURIComponent(timetable.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update timetable state.");
      }
      await loadTimetables();
    } catch (stateError: unknown) {
      setError(stateError instanceof Error ? stateError.message : "Failed to update timetable state.");
    }
  };

  const deleteTimetable = async (timetable: TimetableRecord) => {
    const ok = await confirm({
      title: "Delete timetable?",
      description: `Delete the ${timetable.department.code} semester ${timetable.semester} timetable?`,
      confirmLabel: "Delete Timetable",
      variant: "danger",
    });
    if (!ok) return;
    setError(null);
    try {
      const response = await fetch(
        `/api/staff/webmaster/timetables?id=${encodeURIComponent(timetable.id)}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete timetable.");
      }
      setTimetables((current) => current.filter(({ id }) => id !== timetable.id));
    } catch (deleteError: unknown) {
      setError(deleteError instanceof Error ? deleteError.message : "Failed to delete timetable.");
    }
  };

  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <FileSpreadsheet className="h-4 w-4" /> Webmaster / Academics
            </p>
            <h1 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">Timetable Management</h1>
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
              Create and manage branch routines by academic year and admission batch. Records are public only after their schedule and PDF are verified and published.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 shrink-0"
          >
            <Plus className="h-4 w-4" /> Add timetable
          </button>
        </header>

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading timetables
            </div>
          ) : timetables.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border py-12 text-center">
              <FileSpreadsheet className="mx-auto h-8 w-8 text-muted-foreground/50" />
              <p className="mt-2 font-semibold">No timetable records</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add a verified institutional schedule. No routines are created automatically.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Timetable Cards */}
              <div className="md:hidden space-y-3">
                {timetables.map((timetable) => {
                  const archived = Boolean(timetable.archivedAt);
                  return (
                    <div key={timetable.id} className="rounded-xl border border-border bg-background p-4 space-y-3 text-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold">{timetable.department.code} · Sem {timetable.semester}</div>
                          <div className="mt-0.5 text-xs text-muted-foreground break-words">{timetable.department.name}</div>
                        </div>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shrink-0 ${
                          archived
                            ? "bg-muted text-muted-foreground"
                            : timetable.isPublished
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        }`}>
                          {archived ? <Archive className="h-3.5 w-3.5" /> : timetable.isPublished ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                          {archived ? "Archived" : timetable.isPublished ? "Published" : "Draft"}
                        </span>
                      </div>
                      <div className="text-xs space-y-1">
                        <div>
                          {timetable.academicYear.replace("-", "–")} ·{" "}
                          <span className="text-muted-foreground">
                            {timetable.admissionBatch ? `Batch ${timetable.admissionBatch}` : "Unassigned legacy record"}
                          </span>
                        </div>
                        <div>{timetable.periods.length} period{timetable.periods.length === 1 ? "" : "s"}</div>
                        {timetable.pdfUrl ? (
                          <a
                            href={timetable.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                          >
                            {timetable.pdfName || "Open PDF"} <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <div className="text-muted-foreground">No PDF attached</div>
                        )}
                        {!timetable.isVerified && (
                          <div className="text-amber-700 dark:text-amber-400">PDF unverified</div>
                        )}
                      </div>
                      <div className="flex flex-wrap justify-end gap-1.5 pt-2 border-t border-border">
                        <button
                          type="button"
                          onClick={() => openEdit(timetable)}
                          aria-label="Edit timetable"
                          className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        {archived ? (
                          <button
                            type="button"
                            onClick={() => void setState(timetable, "restore")}
                            aria-label="Restore timetable"
                            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                        ) : timetable.isPublished ? (
                          <button
                            type="button"
                            onClick={() => void setState(timetable, "unpublish")}
                            aria-label="Unpublish timetable"
                            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => void setState(timetable, "publish")}
                              aria-label="Publish timetable"
                              className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void setState(timetable, "archive")}
                              aria-label="Archive timetable"
                              className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                              <Archive className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        {!timetable.isPublished && (
                          <button
                            type="button"
                            onClick={() => void deleteTimetable(timetable)}
                            aria-label="Delete timetable"
                            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          >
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
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Branch / Semester</th>
                    <th className="px-4 py-3">Academic Year / Batch</th>
                    <th className="px-4 py-3">Periods / PDF</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {timetables.map((timetable) => {
                    const archived = Boolean(timetable.archivedAt);
                    return (
                      <tr key={timetable.id} className="transition-colors hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <div className="font-semibold">{timetable.department.code} · Sem {timetable.semester}</div>
                          <div className="mt-0.5 text-xs text-muted-foreground">{timetable.department.name}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div>{timetable.academicYear.replace("-", "–")}</div>
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            {timetable.admissionBatch ? `Batch ${timetable.admissionBatch}` : "Unassigned legacy record"}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div>{timetable.periods.length} period{timetable.periods.length === 1 ? "" : "s"}</div>
                          {timetable.pdfUrl ? (
                            <a
                              href={timetable.pdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-0.5 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                            >
                              {timetable.pdfName || "Open PDF"} <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <div className="mt-0.5 text-xs text-muted-foreground">No PDF attached</div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            archived
                              ? "bg-muted text-muted-foreground"
                              : timetable.isPublished
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                          }`}>
                            {archived ? <Archive className="h-3.5 w-3.5" /> : timetable.isPublished ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                            {archived ? "Archived" : timetable.isPublished ? "Published" : "Draft"}
                          </span>
                          {!timetable.isVerified && (
                            <div className="mt-1 text-xs text-amber-700 dark:text-amber-400">PDF unverified</div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(timetable)}
                              aria-label="Edit timetable"
                              className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            {archived ? (
                              <button
                                type="button"
                                onClick={() => void setState(timetable, "restore")}
                                aria-label="Restore timetable"
                                className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                              >
                                <RotateCcw className="h-4 w-4" />
                              </button>
                            ) : timetable.isPublished ? (
                              <button
                                type="button"
                                onClick={() => void setState(timetable, "unpublish")}
                                aria-label="Unpublish timetable"
                                className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => void setState(timetable, "publish")}
                                  aria-label="Publish timetable"
                                  className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void setState(timetable, "archive")}
                                  aria-label="Archive timetable"
                                  className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                                >
                                  <Archive className="h-4 w-4" />
                                </button>
                              </>
                            )}
                            {!timetable.isPublished && (
                              <button
                                type="button"
                                onClick={() => void deleteTimetable(timetable)}
                                aria-label="Delete timetable"
                                className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                              >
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
          <form
            onSubmit={(event) => void saveTimetable(event)}
            className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-border bg-card shadow-2xl sm:rounded-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 sm:px-5 py-4 shrink-0">
              <div className="min-w-0">
                <h2 className="font-serif text-lg font-bold truncate">{editing ? "Edit timetable" : "Add timetable"}</h2>
                {editing?.sourceKey && <p className="mt-0.5 text-xs text-muted-foreground">Migrated legacy record · batch unassigned</p>}
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close editor"
                className="h-10 w-10 sm:h-auto sm:w-auto sm:p-2 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 overflow-y-auto overscroll-contain p-4 sm:p-5 sm:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                Branch
                <select required value={form.branch} onChange={(event) => updateForm("branch", event.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2">
                  <option value="" disabled>Select branch</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.code}>{department.name}</option>
                  ))}
                </select>
                {departments.length === 0 && (
                  <span className="text-xs text-destructive">No department records are configured.</span>
                )}
              </label>
              <label className="space-y-1 text-sm font-medium">
                Semester
                <select required value={form.semester} onChange={(event) => updateForm("semester", event.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2">
                  <option value="" disabled>Select semester</option>
                  {ACADEMIC_SEMESTERS.map((semester) => <option key={semester} value={semester}>Semester {semester}</option>)}
                </select>
              </label>
              <label className="space-y-1 text-sm font-medium">
                Academic Year
                <input required pattern="\d{4}-\d{4}" value={form.academicYear} onChange={(event) => updateForm("academicYear", event.target.value)} placeholder="YYYY-YYYY" className="w-full rounded-lg border border-border bg-background px-3 py-2" />
              </label>
              <label className="space-y-1 text-sm font-medium">
                Admission Batch
                <select required value={form.admissionBatch} onChange={(event) => updateForm("admissionBatch", event.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2">
                  <option value="" disabled>Select verified batch</option>
                  {TIMETABLE_ADMISSION_BATCHES.map((batch) => <option key={batch} value={batch}>{batch}</option>)}
                </select>
              </label>
              <label className="space-y-1 text-sm font-medium">
                Effective From
                <input maxLength={80} value={form.effectiveFrom} onChange={(event) => updateForm("effectiveFrom", event.target.value)} placeholder="Optional" className="w-full rounded-lg border border-border bg-background px-3 py-2" />
              </label>
              <label className="space-y-1 text-sm font-medium">
                Class Coordinator
                <input maxLength={160} value={form.classCoordinator} onChange={(event) => updateForm("classCoordinator", event.target.value)} placeholder="Optional" className="w-full rounded-lg border border-border bg-background px-3 py-2" />
              </label>
              <label className="space-y-1 text-sm font-medium sm:col-span-2">
                Default Room
                <input maxLength={120} value={form.roomNo} onChange={(event) => updateForm("roomNo", event.target.value)} placeholder="Optional" className="w-full rounded-lg border border-border bg-background px-3 py-2" />
              </label>

              <section className="space-y-3 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold">Periods</h3>
                    <p className="text-xs text-muted-foreground">Enter only the institutionally approved schedule.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateForm("periods", [
                      ...form.periods,
                      { day: "", slot: "", time: "", subject: "", code: "", faculty: "", room: "", isLab: false },
                    ])}
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add period
                  </button>
                </div>
                {form.periods.map((period, index) => (
                  <div key={index} className="grid gap-3 rounded-xl border border-border bg-muted/10 p-3 sm:grid-cols-4">
                    <label className="space-y-1 text-xs font-medium">
                      Day
                      <select required value={period.day} onChange={(event) => updatePeriod(index, "day", event.target.value)} className="w-full rounded-lg border border-border bg-background px-2 py-2">
                        <option value="" disabled>Select day</option>
                        {TIMETABLE_DAYS.map((day) => <option key={day} value={day}>{day.charAt(0) + day.slice(1).toLowerCase()}</option>)}
                      </select>
                    </label>
                    <label className="space-y-1 text-xs font-medium">
                      Slot
                      <input required type="number" min={1} max={20} value={period.slot} onChange={(event) => updatePeriod(index, "slot", event.target.value)} className="w-full rounded-lg border border-border bg-background px-2 py-2" />
                    </label>
                    <label className="space-y-1 text-xs font-medium sm:col-span-2">
                      Time
                      <input required maxLength={80} value={period.time} onChange={(event) => updatePeriod(index, "time", event.target.value)} placeholder="e.g. 10:00 AM – 11:00 AM" className="w-full rounded-lg border border-border bg-background px-2 py-2" />
                    </label>
                    <label className="space-y-1 text-xs font-medium sm:col-span-2">
                      Subject
                      <input required maxLength={240} value={period.subject} onChange={(event) => updatePeriod(index, "subject", event.target.value)} className="w-full rounded-lg border border-border bg-background px-2 py-2" />
                    </label>
                    <label className="space-y-1 text-xs font-medium">
                      Course code
                      <input required maxLength={80} value={period.code} onChange={(event) => updatePeriod(index, "code", event.target.value)} className="w-full rounded-lg border border-border bg-background px-2 py-2" />
                    </label>
                    <label className="space-y-1 text-xs font-medium">
                      Faculty
                      <input required maxLength={160} value={period.faculty} onChange={(event) => updatePeriod(index, "faculty", event.target.value)} className="w-full rounded-lg border border-border bg-background px-2 py-2" />
                    </label>
                    <label className="space-y-1 text-xs font-medium sm:col-span-2">
                      Room
                      <input required maxLength={120} value={period.room} onChange={(event) => updatePeriod(index, "room", event.target.value)} className="w-full rounded-lg border border-border bg-background px-2 py-2" />
                    </label>
                    <div className="flex items-center justify-between sm:col-span-4">
                      <label className="flex items-center gap-2 text-xs font-medium">
                        <input type="checkbox" checked={period.isLab} onChange={(event) => updatePeriod(index, "isLab", event.target.checked)} />
                        Practical / lab
                      </label>
                      <button
                        type="button"
                        onClick={() => updateForm("periods", form.periods.filter((_, periodIndex) => periodIndex !== index))}
                        className="rounded-lg px-2 py-1 text-xs font-semibold text-destructive hover:bg-destructive/10"
                      >
                        Remove period
                      </button>
                    </div>
                  </div>
                ))}
                {form.periods.length === 0 && (
                  <p className="rounded-xl border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
                    No periods entered.
                  </p>
                )}
              </section>

              <section className="space-y-3 sm:col-span-2">
                <div className="space-y-1 text-sm font-medium">
                  PDF routine
                  <input type="file" accept="application/pdf,.pdf" onChange={(event) => void uploadPdf(event)} disabled={uploading} className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5" />
                </div>
                {uploading && <p className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading PDF</p>}
                <label className="space-y-1 text-sm font-medium">
                  Or PDF URL
                  <input value={form.pdfUrl.startsWith("/") ? "" : form.pdfUrl} onChange={(event) => {
                    updateForm("pdfUrl", event.target.value);
                    updateForm("isVerified", false);
                  }} placeholder="https://..." className="w-full rounded-lg border border-border bg-background px-3 py-2" />
                </label>
                {form.pdfUrl && (
                  <p className="text-xs text-muted-foreground">
                    Current file: <a href={form.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">{form.pdfName || form.pdfUrl}</a>
                    <button
                      type="button"
                      onClick={() => {
                        updateForm("pdfUrl", "");
                        updateForm("pdfName", "");
                      }}
                      className="ml-3 font-semibold text-destructive hover:underline"
                    >
                      Remove PDF
                    </button>
                  </p>
                )}
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" checked={form.isVerified} onChange={(event) => setVerified(event.target.checked)} className="mt-1" />
                  <span>I verified this PDF matches the timetable details.</span>
                </label>
              </section>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-border px-4 sm:px-5 py-4 shrink-0">
              <button type="button" onClick={() => setEditorOpen(false)} className="w-full sm:w-auto min-h-11 sm:min-h-0 rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:bg-muted">
                Cancel
              </button>
              <button type="submit" disabled={saving || uploading} className="w-full sm:w-auto min-h-11 sm:min-h-0 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
                {saving ? "Saving…" : "Save timetable"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
