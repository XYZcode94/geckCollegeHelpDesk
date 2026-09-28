"use client";

import React, { useState, useMemo } from "react";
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
  BEU_PAPERS_DATASET,
  BRANCHES,
  SEMESTERS,
  BranchCode,
} from "./ResourceMatrix";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialBranch?: BranchCode;
}

export const FullRepositorySheetModal: React.FC<Props> = ({
  isOpen,
  onClose,
  initialBranch = "ALL",
}) => {
  const [search, setSearch] = useState("");
  const [selectedBranch, setSelectedBranch] = useState<string>(initialBranch);
  const [selectedSem, setSelectedSem] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");

  const filteredItems = useMemo(() => {
    return BEU_PAPERS_DATASET.filter((item) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.branch.toLowerCase().includes(q);

      const matchesBranch =
        selectedBranch === "ALL" || item.branch === selectedBranch;

      const matchesSem =
        selectedSem === "ALL" || String(item.semester) === selectedSem;

      const matchesType =
        selectedType === "ALL" || item.type === selectedType;

      return matchesSearch && matchesBranch && matchesSem && matchesType;
    });
  }, [search, selectedBranch, selectedSem, selectedType]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-background/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-6xl max-h-[92vh] flex flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
        {/* ── Modal Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-border bg-muted/30 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <FolderArchive className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                  Full Document Master Sheet
                </span>
                <span className="text-[11px] text-muted-foreground hidden sm:inline">
                  BEU Patna University Question Bank &amp; Syllabi
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold font-serif text-foreground mt-0.5">
                Complete Academic Repository Sheet
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print Sheet</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ── Filter Controls Ribbon ── */}
        <div className="p-4 border-b border-border bg-card space-y-3 shrink-0">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search subject title, code (e.g. CS301), or branch..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-border bg-background pl-9 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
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
                    onClick={() => setSelectedType(c.key)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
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
          </div>

          {/* Department & Semester Pills Grid */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
            {/* Branch Filter */}
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              <span className="text-[10px] uppercase font-bold text-muted-foreground mr-1">
                BRANCH:
              </span>
              <button
                type="button"
                onClick={() => setSelectedBranch("ALL")}
                className={`px-2.5 py-0.5 rounded-md text-xs font-semibold cursor-pointer ${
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
                  onClick={() => setSelectedBranch(b)}
                  className={`px-2.5 py-0.5 rounded-md text-xs font-semibold cursor-pointer ${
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
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              <span className="text-[10px] uppercase font-bold text-muted-foreground mr-1">
                SEM:
              </span>
              <button
                type="button"
                onClick={() => setSelectedSem("ALL")}
                className={`px-2 py-0.5 rounded-md text-xs font-semibold cursor-pointer ${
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
                  onClick={() => setSelectedSem(String(sem))}
                  className={`px-2 py-0.5 rounded-md text-xs font-semibold cursor-pointer ${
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
        <div className="px-6 py-2 bg-muted/20 border-b border-border flex items-center justify-between text-xs text-muted-foreground font-mono shrink-0">
          <span>
            Listing <strong className="text-foreground">{filteredItems.length}</strong> archived records
            {selectedBranch !== "ALL" && ` for ${selectedBranch}`}
            {selectedSem !== "ALL" && ` (Semester ${selectedSem})`}
          </span>
          <span className="hidden sm:inline">
            Bihar Engineering University Academic Archive
          </span>
        </div>

        {/* ── Table Container ── */}
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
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
                  EXAM YEAR
                </th>
                <th className="py-3 px-4 text-right font-serif text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  DIRECT DOWNLOAD
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted-foreground">
                    <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-30 text-muted-foreground" />
                    <p className="font-bold text-foreground text-sm">No Academic Documents Found</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Try clearing search keywords or switching filters to &quot;All Branches&quot;.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-primary whitespace-nowrap">
                      {item.code}
                    </td>

                    <td className="py-3.5 px-4 font-medium text-foreground">
                      {item.title}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-xs text-muted-foreground whitespace-nowrap">
                      <span className="font-bold text-foreground">{item.branch}</span> • S{item.semester}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border border-primary/20 bg-accent text-primary">
                        {item.type === "pyq" ? "BEU PYQ" : item.type === "midsem" ? "MID-SEM" : "SYLLABUS"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-muted-foreground whitespace-nowrap">
                      {item.year}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <a
                        href={item.downloadUrl}
                        download
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground transition-all shadow-2xs"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                        {item.fileSize && (
                          <span className="text-[10px] font-mono opacity-80 hidden md:inline">
                            ({item.fileSize})
                          </span>
                        )}
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ── Modal Footer ── */}
        <div className="px-6 py-3 border-t border-border bg-muted/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground shrink-0">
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