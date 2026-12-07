"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Download,
  Filter,
  Loader2,
} from "lucide-react";
import {
  ACADEMIC_BRANCHES,
  ACADEMIC_SEMESTERS,
  getAcademicDocumentYear,
  type AcademicDocumentCategory,
  type AcademicDocumentListItem,
} from "@/types/academic-document";
import { FullRepositorySheetModal } from "./FullRepositorySheetModal";

export const BRANCHES = ACADEMIC_BRANCHES;
export const SEMESTERS = ACADEMIC_SEMESTERS;

export type BranchCode = (typeof BRANCHES)[number];
export type SemesterNum = (typeof SEMESTERS)[number];
export type MaterialCategory = "all" | "syllabus" | "pyq" | "midsem";

interface Props {
  searchQuery: string;
}

const CATEGORY_LABELS: Record<AcademicDocumentCategory, string> = {
  SYLLABUS: "Syllabus",
  PYQ: "BEU PYQ",
  MIDSEM: "Mid-Sem",
};
const CATEGORY_BY_FILTER: Record<Exclude<MaterialCategory, "all">, AcademicDocumentCategory> = {
  syllabus: "SYLLABUS",
  pyq: "PYQ",
  midsem: "MIDSEM",
};

function getYearLabel(document: AcademicDocumentListItem) {
  if (document.category === "SYLLABUS") {
    return document.admissionBatch ? `Batch ${document.admissionBatch}` : "Batch not set";
  }
  if (document.category === "PYQ") {
    return document.examYear ? `Exam ${document.examYear}` : "Exam year not set";
  }
  return document.academicYear ? `Academic ${document.academicYear}` : "Academic year not set";
}

export const ResourceMatrix = ({ searchQuery }: Props) => {
  const [documents, setDocuments] = useState<AcademicDocumentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<BranchCode>("CSE");
  const [selectedSem, setSelectedSem] = useState<SemesterNum>(3);
  const [selectedType, setSelectedType] = useState<MaterialCategory>("all");
  const [selectedYear, setSelectedYear] = useState("ALL");
  const [isFullSheetOpen, setIsFullSheetOpen] = useState(false);

  const loadDocuments = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch("/api/academic-documents");
      const data = await response.json();
      if (!response.ok || !data.success || !Array.isArray(data.documents)) {
        throw new Error(data.message || "Failed to fetch academic documents.");
      }
      setDocuments(data.documents);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Failed to fetch academic documents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDocuments();
  }, []);

  const filteredItems = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return documents.filter((document) => {
      const matchesSearch =
        !query ||
        document.title.toLowerCase().includes(query) ||
        (document.courseCode || "").toLowerCase().includes(query) ||
        document.branch.toLowerCase().includes(query);
      const matchesBranch = document.branch === selectedBranch;
      const matchesSem = document.semesters.includes(selectedSem);
      const matchesType =
        selectedType === "all" ||
        document.category === CATEGORY_BY_FILTER[selectedType];
      const matchesYear =
        selectedYear === "ALL" || getAcademicDocumentYear(document) === selectedYear;

      return matchesSearch && matchesBranch && matchesSem && matchesType && matchesYear;
    });
  }, [documents, searchQuery, selectedBranch, selectedSem, selectedType, selectedYear]);

  const availableYears = useMemo(() => {
    if (selectedType === "all") return [];
    return Array.from(
      new Set(
        documents
          .filter(
            (document) =>
              document.branch === selectedBranch &&
              document.semesters.includes(selectedSem) &&
              document.category === CATEGORY_BY_FILTER[selectedType]
          )
          .map(getAcademicDocumentYear)
          .filter((year): year is string => Boolean(year))
      )
    ).sort((a, b) => b.localeCompare(a));
  }, [documents, selectedBranch, selectedSem, selectedType]);

  const isSearchActive = searchQuery.trim().length > 0;

  return (
    <>
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-serif text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Academic Repository Matrix
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Select branch, semester, and category to filter published BEU study material.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
              Showing <strong>{filteredItems.length}</strong> files
            </span>
            <button
              type="button"
              onClick={() => setIsFullSheetOpen(true)}
              className="inline-flex min-h-11 sm:min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-primary/20 bg-accent px-3.5 py-2 text-xs font-bold text-primary shadow-2xs transition-colors hover:bg-accent/80"
            >
              <span>Open Full Sheet</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              1. Select Engineering Department
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {BRANCHES.map((branch) => (
                <button
                  key={branch}
                  type="button"
                  onClick={() => {
                    setSelectedBranch(branch);
                    setSelectedYear("ALL");
                  }}
                  className={`min-h-11 sm:min-h-9 cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                    selectedBranch === branch
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {branch}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              2. Select Semester
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {SEMESTERS.map((semester) => (
                <button
                  key={semester}
                  type="button"
                  onClick={() => {
                    setSelectedSem(semester);
                    setSelectedYear("ALL");
                  }}
                  className={`flex h-11 w-11 sm:h-9 sm:w-10 cursor-pointer items-center justify-center rounded-xl text-xs font-bold transition-all ${
                    selectedSem === semester
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  S{semester}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
            <Filter className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <span className="text-xs font-semibold text-muted-foreground">Category:</span>
            {(["all", "syllabus", "pyq", "midsem"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setSelectedType(type);
                  setSelectedYear("ALL");
                }}
                className={`min-h-10 sm:min-h-8 cursor-pointer rounded-lg px-3 py-1 text-xs capitalize transition-colors ${
                  selectedType === type
                    ? "bg-secondary font-bold text-secondary-foreground shadow-2xs"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                }`}
              >
                {type === "pyq" ? "BEU PYQs" : type === "midsem" ? "Mid-Sem Papers" : type}
              </button>
            ))}
            {selectedType !== "all" && (
              <label className="w-full sm:w-auto sm:ml-auto flex items-center justify-between sm:justify-start gap-2 text-xs font-semibold text-muted-foreground pt-1 sm:pt-0">
                <span>
                  {selectedType === "syllabus"
                    ? "Admission batch:"
                    : selectedType === "pyq"
                      ? "Exam year:"
                      : "Academic year:"}
                </span>
                <select
                  value={selectedYear}
                  onChange={(event) => setSelectedYear(event.target.value)}
                  className="min-h-10 sm:min-h-8 rounded-lg border border-border bg-background px-2.5 py-1.5 text-base sm:text-xs text-foreground outline-none focus:border-primary"
                >
                  <option value="ALL">All years</option>
                  {availableYears.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </label>
            )}
          </div>
        </div>

        {isSearchActive && (
          <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-accent/40 px-4 py-2 text-xs text-foreground">
            <span>
              Search within the selected filters:{" "}
              <strong className="font-mono text-primary">&quot;{searchQuery}&quot;</strong>
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {filteredItems.length} matches
            </span>
          </div>
        )}

        {/* Mobile Card View */}
        <div className="space-y-3 md:hidden">
          {loading ? (
            <div className="rounded-xl border border-border bg-card py-12 text-center text-muted-foreground">
              <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin" />
              Loading published documents
            </div>
          ) : loadError ? (
            <div className="rounded-xl border border-border bg-card p-6 text-center text-destructive">
              <p className="font-semibold">Unable to load academic documents</p>
              <p className="mt-1 text-xs">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadDocuments()}
                className="mt-3 min-h-11 rounded-lg border border-border px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
              >
                Try again
              </button>
            </div>
          ) : filteredItems.length > 0 ? (
            filteredItems.map((document) => (
              <article
                key={document.id}
                className="rounded-xl border border-border bg-card p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {document.courseCode || "—"}
                  </span>
                  <span className="inline-flex rounded-md border border-primary/20 bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary shrink-0">
                    {CATEGORY_LABELS[document.category]}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground leading-snug">
                    {document.title}
                  </h3>
                  {document.examType && (
                    <p className="mt-0.5 text-xs text-muted-foreground">{document.examType}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs text-muted-foreground font-mono">
                  <span>
                    <strong className="text-foreground">{document.branch}</strong> ·{" "}
                    {document.semesters.map((s) => `S${s}`).join(", ")} · {getYearLabel(document)}
                  </span>
                  {document.fileUrl ? (
                    <a
                      href={document.fileUrl}
                      download
                      className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-bold text-foreground shadow-2xs transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </a>
                  ) : (
                    <span className="text-xs text-muted-foreground">Unavailable</span>
                  )}
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-xl border border-border bg-card py-12 px-4 text-center text-muted-foreground">
              <BookOpen className="mx-auto mb-2 h-8 w-8 opacity-30" />
              <p className="text-sm font-semibold text-foreground">No Academic Documents Found</p>
              <p className="mt-0.5 text-xs">
                No published files match Semester {selectedSem} for {selectedBranch} in{" "}
                {selectedType === "all" ? "all categories" : CATEGORY_LABELS[CATEGORY_BY_FILTER[selectedType]]}.
              </p>
            </div>
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
          <table className="w-full min-w-[680px] text-left text-xs sm:text-sm">
            <thead className="border-b border-border bg-muted/40 font-serif text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 sm:px-6">Course Code</th>
                <th className="px-4 py-3 sm:px-6">Subject / Material Title</th>
                <th className="px-4 py-3 sm:px-6">Department &amp; Sem</th>
                <th className="px-4 py-3 sm:px-6">Classification</th>
                <th className="px-4 py-3 sm:px-6">Batch / Year</th>
                <th className="px-4 py-3 text-right sm:px-6">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin" />
                    Loading published documents
                  </td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-destructive">
                    <p className="font-semibold">Unable to load academic documents</p>
                    <p className="mt-1 text-xs">{loadError}</p>
                    <button
                      type="button"
                      onClick={() => void loadDocuments()}
                      className="mt-3 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              ) : filteredItems.length > 0 ? (
                filteredItems.map((document) => (
                  <tr key={document.id} className="transition-colors hover:bg-muted/30">
                    <td className="px-4 py-3.5 font-mono font-bold text-primary sm:px-6">
                      {document.courseCode || "—"}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-foreground sm:px-6">
                      {document.title}
                      {document.examType && (
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {document.examType}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground sm:px-6">
                      <span className="font-bold text-foreground">{document.branch}</span>
                      {" · "}
                      {document.semesters.map((semester) => `S${semester}`).join(", ")}
                    </td>
                    <td className="px-4 py-3.5 sm:px-6">
                      <span className="inline-flex rounded-md border border-primary/20 bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                        {CATEGORY_LABELS[document.category]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground sm:px-6">
                      {getYearLabel(document)}
                    </td>
                    <td className="px-4 py-3.5 text-right sm:px-6">
                      {document.fileUrl ? (
                        <a
                          href={document.fileUrl}
                          download
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1 text-xs font-bold text-foreground shadow-2xs transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>PDF</span>
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground">Unavailable</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    <BookOpen className="mx-auto mb-2 h-8 w-8 opacity-30" />
                    <p className="text-sm font-semibold text-foreground">No Academic Documents Found</p>
                    <p className="mt-0.5 text-xs">
                      No published files match Semester {selectedSem} for {selectedBranch} in{" "}
                      {selectedType === "all" ? "all categories" : CATEGORY_LABELS[CATEGORY_BY_FILTER[selectedType]]}.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <FullRepositorySheetModal
        isOpen={isFullSheetOpen}
        onClose={() => setIsFullSheetOpen(false)}
        initialBranch={selectedBranch}
        documents={documents}
      />
    </>
  );
};
