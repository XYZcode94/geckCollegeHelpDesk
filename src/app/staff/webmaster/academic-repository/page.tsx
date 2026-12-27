"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Edit2,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import {
  ACADEMIC_BRANCHES,
  ACADEMIC_SEMESTERS,
  type AcademicDocumentCategory,
} from "@/types/academic-document";

interface ManagedDocument {
  id: string;
  sourceKey: string | null;
  courseCode: string | null;
  title: string;
  category: AcademicDocumentCategory;
  admissionBatch: string | null;
  examYear: number | null;
  academicYear: string | null;
  examType: string | null;
  fileUrl: string | null;
  fileName: string | null;
  fileType: string | null;
  fileSizeBytes: number | null;
  fileSizeDisplay: string | null;
  legacyYear: number | null;
  isVerified: boolean;
  isPublished: boolean;
  department: { code: string };
  semesters: { semester: number }[];
}

interface DocumentForm {
  courseCode: string;
  title: string;
  category: AcademicDocumentCategory;
  branch: (typeof ACADEMIC_BRANCHES)[number];
  semesters: number[];
  admissionBatch: string;
  examYear: string;
  academicYear: string;
  examType: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number | null;
  fileSizeDisplay: string;
  isVerified: boolean;
  isPublished: boolean;
}

const EMPTY_FORM: DocumentForm = {
  courseCode: "",
  title: "",
  category: "PYQ",
  branch: "CSE",
  semesters: [1],
  admissionBatch: "",
  examYear: "",
  academicYear: "",
  examType: "",
  fileUrl: "",
  fileName: "",
  fileType: "",
  fileSizeBytes: null,
  fileSizeDisplay: "",
  isVerified: false,
  isPublished: false,
};

const CATEGORY_LABELS: Record<AcademicDocumentCategory, string> = {
  SYLLABUS: "Syllabus",
  PYQ: "BEU PYQ",
  MIDSEM: "Mid-Sem Paper",
};

function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function getYearSummary(document: ManagedDocument) {
  if (document.category === "SYLLABUS") return document.admissionBatch || "Batch not set";
  if (document.category === "PYQ") return document.examYear?.toString() || "Exam year not set";
  return document.academicYear || "Academic year not set";
}

export default function AcademicRepositoryManager() {
  const confirm = useConfirm();
  const [documents, setDocuments] = useState<ManagedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<ManagedDocument | null>(null);
  const [form, setForm] = useState<DocumentForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/staff/webmaster/academic-documents");
      const data = await response.json();
      if (!response.ok || !data.success || !Array.isArray(data.documents)) {
        throw new Error(data.message || "Unable to load academic documents.");
      }
      setDocuments(data.documents);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load academic documents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDocuments();
  }, []);

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return documents.filter((document) => {
      const matchesCategory =
        categoryFilter === "ALL" || document.category === categoryFilter;
      const matchesSearch =
        !query ||
        document.title.toLowerCase().includes(query) ||
        (document.courseCode || "").toLowerCase().includes(query) ||
        document.department.code.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [documents, search, categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, semesters: [1] });
    setError(null);
    setEditorOpen(true);
  };

  const openEdit = (document: ManagedDocument) => {
    setEditing(document);
    setForm({
      courseCode: document.courseCode || "",
      title: document.title,
      category: document.category,
      branch: document.department.code as DocumentForm["branch"],
      semesters: document.semesters.map(({ semester }) => semester),
      admissionBatch: document.admissionBatch || "",
      examYear: document.examYear?.toString() || "",
      academicYear: document.academicYear || "",
      examType: document.examType || "",
      fileUrl: document.fileUrl || "",
      fileName: document.fileName || "",
      fileType: document.fileType || "",
      fileSizeBytes: document.fileSizeBytes,
      fileSizeDisplay: document.fileSizeDisplay || "",
      isVerified: document.isVerified,
      isPublished: document.isPublished,
    });
    setError(null);
    setEditorOpen(true);
  };

  const updateForm = <K extends keyof DocumentForm>(key: K, value: DocumentForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const toggleSemester = (semester: number) => {
    setForm((current) => ({
      ...current,
      semesters: current.semesters.includes(semester)
        ? current.semesters.filter((value) => value !== semester)
        : [...current.semesters, semester].sort((a, b) => a - b),
    }));
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", "academic-repository");
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok || !data.success || !data.url) {
        throw new Error(data.message || "Upload failed.");
      }

      setForm((current) => ({
        ...current,
        fileUrl: data.url,
        fileName: file.name,
        fileType: file.name.split(".").pop()?.toUpperCase() || "PDF",
        fileSizeBytes: file.size,
        fileSizeDisplay: formatBytes(file.size),
        isVerified: true,
      }));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        courseCode: form.courseCode.trim() || null,
        admissionBatch: form.admissionBatch.trim() || null,
        examYear: form.examYear ? Number(form.examYear) : null,
        academicYear: form.academicYear.trim() || null,
        examType: form.examType.trim() || null,
        fileUrl: form.fileUrl.trim() || null,
        fileName: form.fileName.trim() || null,
        fileType: form.fileType.trim() || null,
        fileSizeDisplay: form.fileSizeDisplay.trim() || null,
      };
      const url = editing
        ? `/api/staff/webmaster/academic-documents?id=${encodeURIComponent(editing.id)}`
        : "/api/staff/webmaster/academic-documents";
      const response = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save the document.");
      }
      setEditorOpen(false);
      await loadDocuments();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Failed to save the document.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (document: ManagedDocument) => {
    setError(null);
    try {
      const response = await fetch(
        `/api/staff/webmaster/academic-documents?id=${encodeURIComponent(document.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isPublished: !document.isPublished }),
        }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update publication state.");
      }
      setDocuments((current) =>
        current.map((item) => (item.id === document.id ? data.document : item))
      );
    } catch (toggleError) {
      setError(toggleError instanceof Error ? toggleError.message : "Failed to update publication state.");
    }
  };

  const deleteDocument = async (document: ManagedDocument) => {
    const ok = await confirm({
      title: "Delete document?",
      description: `Delete "${document.title}"? This removes its database record.`,
      confirmLabel: "Delete Document",
      variant: "danger",
    });
    if (!ok) return;
    setError(null);
    try {
      const response = await fetch(
        `/api/staff/webmaster/academic-documents?id=${encodeURIComponent(document.id)}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete the document.");
      }
      setDocuments((current) => current.filter((item) => item.id !== document.id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Failed to delete the document.");
    }
  };

  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <BookOpen className="h-4 w-4" /> Webmaster / Student Services
            </p>
            <h1 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">Academic Repository</h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Manage branch and semester documents. A document is visible to students only after its link and category-specific year are verified.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 shrink-0"
          >
            <Plus className="h-4 w-4" /> Add document
          </button>
        </header>

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search title, course code, or branch"
                className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background py-2 pl-9 pr-3 text-base sm:text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex overflow-x-auto max-w-full gap-2 pb-1 sm:pb-0 no-scrollbar">
              {["ALL", "SYLLABUS", "PYQ", "MIDSEM"].map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setCategoryFilter(category)}
                  className={`min-h-10 sm:min-h-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors shrink-0 ${
                    categoryFilter === category
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {category === "ALL" ? "All" : CATEGORY_LABELS[category as AcademicDocumentCategory]}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading documents
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border py-12 text-center">
              <FileText className="mx-auto h-8 w-8 text-muted-foreground/50" />
              <p className="mt-2 font-semibold">No academic documents found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add a document or change the search and category filters.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Document Cards */}
              <div className="md:hidden space-y-3">
                {filteredDocuments.map((document) => (
                  <div key={document.id} className="rounded-xl border border-border bg-background p-4 space-y-3 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold break-words">{document.title}</div>
                        <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                          {document.courseCode || "No course code"}
                          {document.legacyYear ? ` · Imported year: ${document.legacyYear}` : ""}
                        </div>
                      </div>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shrink-0 ${
                        document.isPublished
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                      }`}>
                        {document.isPublished ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        {document.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>
                    <div className="text-xs space-y-1 text-muted-foreground">
                      <div>
                        <span className="font-semibold text-foreground">{document.department.code}</span>{" "}
                        · {document.semesters.map(({ semester }) => `S${semester}`).join(", ")}
                      </div>
                      <div>
                        {CATEGORY_LABELS[document.category]} · {getYearSummary(document)}
                        {document.examType ? ` · ${document.examType}` : ""}
                      </div>
                      {!document.isVerified && (
                        <div className="text-amber-700 dark:text-amber-400">Link unverified</div>
                      )}
                    </div>
                    <div className="flex flex-wrap justify-end gap-1.5 pt-2 border-t border-border">
                      {document.fileUrl && (
                        <a
                          href={document.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${document.title}`}
                          className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => void togglePublished(document)}
                        aria-label={document.isPublished ? "Unpublish document" : "Publish document"}
                        className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        {document.isPublished ? <XCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(document)}
                        aria-label="Edit document"
                        className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteDocument(document)}
                        aria-label="Delete document"
                        className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Document</th>
                    <th className="px-4 py-3">Branch / Semester</th>
                    <th className="px-4 py-3">Category / Year</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredDocuments.map((document) => (
                    <tr key={document.id} className="transition-colors hover:bg-muted/20">
                      <td className="px-4 py-3">
                        <div className="font-semibold">{document.title}</div>
                        <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                          {document.courseCode || "No course code"}
                          {document.legacyYear ? ` · Imported year: ${document.legacyYear}` : ""}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <span className="font-semibold text-foreground">{document.department.code}</span>
                        <span className="ml-2">
                          {document.semesters.map(({ semester }) => `S${semester}`).join(", ")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div>{CATEGORY_LABELS[document.category]}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {getYearSummary(document)}
                          {document.examType ? ` · ${document.examType}` : ""}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          document.isPublished
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        }`}>
                          {document.isPublished ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                          {document.isPublished ? "Published" : "Draft"}
                        </span>
                        {!document.isVerified && (
                          <div className="mt-1 text-xs text-amber-700 dark:text-amber-400">Link unverified</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          {document.fileUrl && (
                            <a
                              href={document.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${document.title}`}
                              className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => void togglePublished(document)}
                            aria-label={document.isPublished ? "Unpublish document" : "Publish document"}
                            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            {document.isPublished ? <XCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(document)}
                            aria-label="Edit document"
                            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteDocument(document)}
                            aria-label="Delete document"
                            className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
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
            onSubmit={handleSave}
            className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-border bg-card shadow-2xl sm:rounded-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 sm:px-5 py-4 shrink-0">
              <div className="min-w-0">
                <h2 className="font-serif text-lg font-bold truncate">{editing ? "Edit document" : "Add academic document"}</h2>
                {editing?.sourceKey && <p className="mt-0.5 text-xs text-muted-foreground truncate">Legacy record: {editing.sourceKey}</p>}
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
              <label className="space-y-1 text-sm font-medium sm:col-span-2">
                Subject / document title
                <input required maxLength={240} value={form.title} onChange={(event) => updateForm("title", event.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
              </label>
              <label className="space-y-1 text-sm font-medium">
                Course code (optional)
                <input maxLength={80} value={form.courseCode} onChange={(event) => updateForm("courseCode", event.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
              </label>
              <label className="space-y-1 text-sm font-medium">
                Category
                <select value={form.category} onChange={(event) => updateForm("category", event.target.value as AcademicDocumentCategory)} className="w-full rounded-lg border border-border bg-background px-3 py-2">
                  <option value="SYLLABUS">Syllabus</option>
                  <option value="PYQ">BEU PYQ</option>
                  <option value="MIDSEM">Mid-Sem Paper</option>
                </select>
              </label>
              <label className="space-y-1 text-sm font-medium">
                Branch
                <select value={form.branch} onChange={(event) => updateForm("branch", event.target.value as DocumentForm["branch"])} className="w-full rounded-lg border border-border bg-background px-3 py-2">
                  {ACADEMIC_BRANCHES.map((branch) => <option key={branch} value={branch}>{branch}</option>)}
                </select>
              </label>
              <fieldset className="space-y-2 sm:col-span-2">
                <legend className="text-sm font-medium">Applicable semesters</legend>
                <div className="flex flex-wrap gap-2">
                  {ACADEMIC_SEMESTERS.map((semester) => (
                    <label key={semester} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm ${
                      form.semesters.includes(semester) ? "border-primary bg-primary/10 text-primary" : "border-border bg-background"
                    }`}>
                      <input type="checkbox" checked={form.semesters.includes(semester)} onChange={() => toggleSemester(semester)} className="sr-only" />
                      S{semester}
                    </label>
                  ))}
                </div>
              </fieldset>
              {form.category === "SYLLABUS" ? (
                <label className="space-y-1 text-sm font-medium">
                  Admission batch (year)
                  <input inputMode="numeric" pattern="\d{4}" maxLength={4} value={form.admissionBatch} onChange={(event) => updateForm("admissionBatch", event.target.value)} placeholder="e.g. 2022" className="w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
                </label>
              ) : form.category === "PYQ" ? (
                <label className="space-y-1 text-sm font-medium">
                  Exam year
                  <input type="number" min={1950} max={2100} value={form.examYear} onChange={(event) => updateForm("examYear", event.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
                </label>
              ) : (
                <label className="space-y-1 text-sm font-medium">
                  Academic year
                  <input maxLength={20} value={form.academicYear} onChange={(event) => updateForm("academicYear", event.target.value)} placeholder="e.g. 2025-2026" className="w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
                </label>
              )}
              {form.category !== "SYLLABUS" && (
                <label className="space-y-1 text-sm font-medium">
                  Exam type (optional)
                  <input maxLength={80} value={form.examType} onChange={(event) => updateForm("examType", event.target.value)} placeholder="e.g. End-Semester, Supplementary" className="w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
                </label>
              )}
              <div className="space-y-2 sm:col-span-2">
                <label className="space-y-1 text-sm font-medium">
                  Document file (PDF)
                  <input type="file" accept="application/pdf,.pdf" onChange={(event) => void handleUpload(event)} disabled={uploading} className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5" />
                </label>
                {uploading && <p className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading file</p>}
                <label className="space-y-1 text-sm font-medium">
                  Or document URL
                  <input type="url" value={form.fileUrl.startsWith("/") ? "" : form.fileUrl} onChange={(event) => {
                    updateForm("fileUrl", event.target.value);
                    updateForm("isVerified", false);
                  }} placeholder="https://..." className="w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
                </label>
                {form.fileUrl && (
                  <p className="text-xs text-muted-foreground">
                    Current file: <a href={form.fileUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">{form.fileName || form.fileUrl}</a>
                    {form.fileSizeDisplay ? ` · ${form.fileSizeDisplay}` : ""}
                  </p>
                )}
              </div>
              <label className="flex items-start gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={form.isVerified} onChange={(event) => updateForm("isVerified", event.target.checked)} className="mt-1" />
                <span>I've opened the document and verified that it matches these details.</span>
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
                <input type="checkbox" checked={form.isPublished} onChange={(event) => updateForm("isPublished", event.target.checked)} />
                Publish to students after saving
              </label>
              {editing?.legacyYear && (
                <p className="text-xs text-muted-foreground sm:col-span-2">
                  Original generic year retained for reference: {editing.legacyYear}. Assign the category-specific year above only after verifying it.
                </p>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-border px-4 sm:px-5 py-4 shrink-0">
              <button type="button" onClick={() => setEditorOpen(false)} className="w-full sm:w-auto min-h-11 sm:min-h-0 rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:bg-muted">Cancel</button>
              <button type="submit" disabled={saving || uploading || form.semesters.length === 0} className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save document
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
