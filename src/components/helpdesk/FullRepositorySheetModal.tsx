"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  FileText,
  X,
  Search,
  Download,
  Printer,
  BookOpen,
  CheckCircle2,
  FolderArchive,
} from "lucide-react";
import {
  ACADEMIC_BRANCHES,
  ACADEMIC_SEMESTERS,
  getAcademicDocumentYear,
  type AcademicBranch,
  type AcademicDocumentListItem,
} from "@/types/academic-document";

const BRANCHES = ACADEMIC_BRANCHES;
const SEMESTERS = ACADEMIC_SEMESTERS;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialBranch?: AcademicBranch;
  documents: AcademicDocumentListItem[];
}

export const FullRepositorySheetModal: React.FC<Props> = ({
  isOpen,
  onClose,
  initialBranch = "CSE",
  documents,
}) => {
  const [search, setSearch] = useState("");
  const [selectedBranch, setSelectedBranch] = useState<string>(initialBranch);
  const [selectedSem, setSelectedSem] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [selectedYear, setSelectedYear] = useState("ALL");

  useEffect(() => {
    if (isOpen) setSelectedBranch(initialBranch);
  }, [isOpen, initialBranch]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const filteredItems = useMemo(() => {
    return documents.filter((item) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.courseCode || "").toLowerCase().includes(q) ||
        item.branch.toLowerCase().includes(q);

      const matchesBranch =
        selectedBranch === "ALL" || item.branch === selectedBranch;

      const matchesSem =
        selectedSem === "ALL" || item.semesters.includes(Number(selectedSem));

      const matchesType =
        selectedType === "ALL" || item.category === selectedType.toUpperCase();
      const matchesYear =
        selectedYear === "ALL" || getAcademicDocumentYear(item) === selectedYear;

      return matchesSearch && matchesBranch && matchesSem && matchesType && matchesYear;
    });
  }, [documents, search, selectedBranch, selectedSem, selectedType, selectedYear]);

  const availableYears = useMemo(() => {
    if (selectedType === "ALL") return [];
    return Array.from(
      new Set(
        documents
          .filter(
            (document) =>
              (selectedBranch === "ALL" || document.branch === selectedBranch) &&
              (selectedSem === "ALL" || document.semesters.includes(Number(selectedSem))) &&
              document.category === selectedType.toUpperCase()
          )
          .map(getAcademicDocumentYear)
          .filter((year): year is string => Boolean(year))
      )
    ).sort((a, b) => b.localeCompare(a));
  }, [documents, selectedBranch, selectedSem, selectedType]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-background/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-6xl max-h-[92dvh] flex flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
        {/* ── Modal Header ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-border bg-muted/30 shrink-0">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <FolderArchive className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                  Full Document Master Sheet
                </span>
                <span className="text-[11px] text-muted-foreground hidden sm:inline">
                  BEU Patna University Question Bank &amp; Syllabi
                </span>
              </div>
              <h2 className="text-base sm:text-xl font-bold font-serif text-foreground mt-0.5 leading-snug">
                Complete Academic Repository Sheet
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print Sheet</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ── Filter Controls Ribbon ── */}
        <div className="p-3 sm:p-4 border-b border-border bg-card space-y-3 shrink-0">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search subject, code (CS301), branch..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full min-h-10 sm:min-h-8 rounded-xl border border-border bg-background pl-9 pr-3 py-1.5 text-base sm:text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto scrollbar-none pb-1 md:pb-0">
              {[
                { key: "ALL", label: "All Papers" },
                { key: "pyq", label: "BEU PYQs" },
                { key: "midsem", label: "Mid-Sem" },
                { key: "syllabus", label: "Syllabi" },
              ].map((c) => {
                const active = selectedType === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => {
                      setSelectedType(c.key);
                      setSelectedYear("ALL");
                    }}
                    className={`min-h-9 sm:min-h-7 px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                      active
                        ? "bg-primary text-primary-foreground shadow-2xs font-bold"
                        : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
            {selectedType !== "ALL" && (
              <label className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                {selectedType === "syllabus"
                  ? "Admission batch"
                  : selectedType === "pyq"
                    ? "Exam year"
                    : "Academic year"}
                <select
                  value={selectedYear}
                  onChange={(event) => setSelectedYear(event.target.value)}
                  className="min-h-9 sm:min-h-8 rounded-lg border border-border bg-background px-2.5 py-1.5 text-base sm:text-xs text-foreground"
                >
                  <option value="ALL">All</option>
                  {availableYears.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </label>
            )}
          </div>

          {/* Department & Semester Pills Grid */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2 pt-2 border-t border-border/60">
            {/* Branch Filter */}
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-0.5">
              <span className="text-[10px] uppercase font-bold text-muted-foreground mr-1 shrink-0">
                BRANCH:
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedBranch("ALL");
                  setSelectedYear("ALL");
                }}
                className={`min-h-8 sm:min-h-6 px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 cursor-pointer ${
                  selectedBranch === "ALL"
                    ? "bg-secondary text-secondary-foreground font-bold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                All Branches
              </button>
              {BRANCHES.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => {
                    setSelectedBranch(b);
                    setSelectedYear("ALL");
                  }}
                  className={`min-h-8 sm:min-h-6 px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 cursor-pointer ${
                    selectedBranch === b
                      ? "bg-secondary text-secondary-foreground font-bold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>

            {/* Semester Filter */}
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-0.5">
              <span className="text-[10px] uppercase font-bold text-muted-foreground mr-1 shrink-0">
                SEM:
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedSem("ALL");
                  setSelectedYear("ALL");
                }}
                className={`min-h-8 sm:min-h-6 px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 cursor-pointer ${
                  selectedSem === "ALL"
                    ? "bg-secondary text-secondary-foreground font-bold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                All
              </button>
              {SEMESTERS.map((sem) => (
                <button
                  key={sem}
                  type="button"
                  onClick={() => {
                    setSelectedSem(String(sem));
                    setSelectedYear("ALL");
                  }}
                  className={`min-h-8 sm:min-h-6 px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 cursor-pointer ${
                    selectedSem === String(sem)
                      ? "bg-secondary text-secondary-foreground font-bold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  S{sem}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Subtitle Count Bar ── */}
        <div className="px-4 sm:px-6 py-2 bg-muted/20 border-b border-border flex items-center justify-between text-xs text-muted-foreground font-mono shrink-0">
          <span>
            Listing <strong className="text-foreground">{filteredItems.length}</strong> archived records
            {selectedBranch !== "ALL" && ` for ${selectedBranch}`}
            {selectedSem !== "ALL" && ` (Semester ${selectedSem})`}
          </span>
          <span className="hidden sm:inline">
            Bihar Engineering University Academic Archive
          </span>
        </div>

        {/* ── Responsive Body (Mobile Cards + Desktop Table) ── */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {filteredItems.length === 0 ? (
            <div className="py-14 px-4 text-center text-muted-foreground">
              <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-30 text-muted-foreground" />
              <p className="font-bold text-foreground text-sm">No Academic Documents Found</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                Try clearing search keywords or switching filters to &quot;All Branches&quot;.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Card Directory */}
              <div className="divide-y divide-border/60 md:hidden">
                {filteredItems.map((item) => (
                  <div key={item.id} className="p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-primary">
                          {item.courseCode || "—"}
                        </span>
                        <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border border-primary/20 bg-accent text-primary">
                          {item.category === "PYQ"
                            ? "BEU PYQ"
                            : item.category === "MIDSEM"
                              ? "MID-SEM"
                              : "SYLLABUS"}
                        </span>
                        {item.examType && (
                          <span className="text-[10px] text-muted-foreground">{item.examType}</span>
                        )}
                      </div>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {getAcademicDocumentYear(item) || "Year not set"}
                      </span>
                    </div>

                    <p className="text-sm font-medium text-foreground leading-snug">
                      {item.title}
                    </p>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="font-mono text-xs text-muted-foreground">
                        <strong className="text-foreground">{item.branch}</strong>
                        {" · "}
                        {item.semesters.map((semester) => `S${semester}`).join(", ")}
                      </span>
                      {item.fileUrl ? (
                        <a
                          href={item.fileUrl}
                          download
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-bold text-foreground shadow-2xs transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground shrink-0"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download</span>
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground">Unavailable</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full min-w-[740px] text-left text-xs sm:text-sm border-collapse">
                  <thead className="sticky top-0 z-20 bg-card shadow-xs border-b border-border">
                    <tr className="bg-muted/30">
                      <th className="py-3 px-4 font-serif text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        SUBJECT CODE
                      </th>
                      <th className="py-3 px-4 font-serif text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        SUBJECT / PAPER TITLE
                      </th>
                      <th className="py-3 px-4 font-serif text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        BRANCH &amp; SEM
                      </th>
                      <th className="py-3 px-4 font-serif text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        TYPE
                      </th>
                      <th className="py-3 px-4 font-serif text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        BATCH / YEAR
                      </th>
                      <th className="py-3 px-4 text-right font-serif text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        DIRECT DOWNLOAD
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {filteredItems.map((item) => (
                      <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-primary whitespace-nowrap">
                          {item.courseCode || "—"}
                        </td>

                        <td className="py-3.5 px-4 font-medium text-foreground">
                          {item.title}
                        </td>

                        <td className="py-3.5 px-4 font-mono text-xs text-muted-foreground whitespace-nowrap">
                          <span className="font-bold text-foreground">{item.branch}</span>
                          {" · "}
                          {item.semesters.map((semester) => `S${semester}`).join(", ")}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border border-primary/20 bg-accent text-primary">
                            {item.category === "PYQ"
                              ? "BEU PYQ"
                              : item.category === "MIDSEM"
                                ? "MID-SEM"
                                : "SYLLABUS"}
                          </span>
                          {item.examType && (
                            <span className="ml-1 text-[10px] text-muted-foreground">{item.examType}</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 font-mono text-muted-foreground whitespace-nowrap">
                          {getAcademicDocumentYear(item) || "Year not set"}
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          {item.fileUrl ? (
                            <a
                              href={item.fileUrl}
                              download
                              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground shadow-2xs transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>Download</span>
                              {(item.fileSizeDisplay || item.fileSizeBytes) && (
                                <span className="hidden font-mono text-[10px] opacity-80 md:inline">
                                  ({item.fileSizeDisplay || `${Math.round((item.fileSizeBytes || 0) / 1024)} KB`})
                                </span>
                              )}
                            </a>
                          ) : (
                            <span className="text-xs text-muted-foreground">Unavailable</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* ── Modal Footer ── */}
        <div className="px-4 sm:px-6 py-3 border-t border-border bg-muted/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground text-center sm:text-left shrink-0">
          <div className="flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            <span>Official digital library records preserved under Central Library Desk</span>
          </div>
          <span className="font-mono text-[11px]">GEC Kishanganj</span>
        </div>
      </div>
    </div>
  );
};