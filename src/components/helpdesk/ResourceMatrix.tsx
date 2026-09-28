"use client";

import React, { useState, useMemo } from "react";
import { Download, Filter, BookOpen, Search, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { FullRepositorySheetModal } from "./FullRepositorySheetModal";

export const BRANCHES = ["CSE", "AIML", "ECE", "EE", "MECH", "CIVIL"] as const;
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export type BranchCode = (typeof BRANCHES)[number];
export type SemesterNum = (typeof SEMESTERS)[number];
export type MaterialCategory = "all" | "syllabus" | "pyq" | "midsem";

export interface AcademicPaperItem {
  id: string;
  code: string;
  title: string;
  branch: BranchCode;
  semester: SemesterNum;
  year: number;
  type: "syllabus" | "pyq" | "midsem";
  downloadUrl: string;
  fileSize?: string;
}

export const BEU_PAPERS_DATASET: AcademicPaperItem[] = [
  // ── CSE ──
  { id: "cse-1", code: "PCC-CS301", title: "Data Structures & Algorithms", branch: "CSE", semester: 3, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.4 MB" },
  { id: "cse-2", code: "PCC-CS301-M", title: "Data Structures Mid-Sem Examination", branch: "CSE", semester: 3, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "540 KB" },
  { id: "cse-3", code: "BEU-CS-S3", title: "Complete BEU 3rd Sem CSE Scheme & Syllabus", branch: "CSE", semester: 3, year: 2026, type: "syllabus", downloadUrl: "/documents/sample-syllabus.pdf", fileSize: "820 KB" },
  { id: "cse-4", code: "PCC-CS401", title: "Discrete Mathematics & Graph Theory", branch: "CSE", semester: 4, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.2 MB" },
  { id: "cse-5", code: "PCC-CS402", title: "Computer Organization & Architecture", branch: "CSE", semester: 4, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.6 MB" },
  { id: "cse-6", code: "PCC-CS501", title: "Database Management Systems (DBMS)", branch: "CSE", semester: 5, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.8 MB" },
  { id: "cse-7", code: "PCC-CS502", title: "Formal Language & Automata Theory (FLAT)", branch: "CSE", semester: 5, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.3 MB" },
  { id: "cse-8", code: "PCC-CS503", title: "Operating Systems (OS)", branch: "CSE", semester: 5, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "620 KB" },
  { id: "cse-9", code: "PCC-CS601", title: "Compiler Design & Code Optimization", branch: "CSE", semester: 6, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.5 MB" },
  { id: "cse-10", code: "PCC-CS602", title: "Computer Networks & Protocol Suite", branch: "CSE", semester: 6, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.7 MB" },

  // ── AIML ──
  { id: "ai-1", code: "PCC-AI301", title: "Python for Data Science & Machine Learning", branch: "AIML", semester: 3, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.1 MB" },
  { id: "ai-2", code: "BEU-AI-S3", title: "BEU 3rd Sem Artificial Intelligence & ML Syllabus", branch: "AIML", semester: 3, year: 2026, type: "syllabus", downloadUrl: "/documents/sample-syllabus.pdf", fileSize: "910 KB" },
  { id: "ai-3", code: "PCC-AI401", title: "Applied Linear Algebra & Optimization", branch: "AIML", semester: 4, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.3 MB" },
  { id: "ai-4", code: "PCC-AI501", title: "Machine Learning Core Foundations", branch: "AIML", semester: 5, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "2.1 MB" },
  { id: "ai-5", code: "PCC-AI502", title: "Natural Language Processing (NLP)", branch: "AIML", semester: 5, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "590 KB" },

  // ── CIVIL ──
  { id: "ce-1", code: "PCC-CE301", title: "Surveying & Geomatics Engineering", branch: "CIVIL", semester: 3, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.4 MB" },
  { id: "ce-2", code: "PCC-CE401", title: "Fluid Mechanics & Open Channel Hydraulics", branch: "CIVIL", semester: 4, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.8 MB" },
  { id: "ce-3", code: "PCC-CE501", title: "Design of Reinforced Concrete Structures (RCC)", branch: "CIVIL", semester: 5, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "2.2 MB" },
  { id: "ce-4", code: "PCC-CE502", title: "Geotechnical Engineering & Soil Mechanics", branch: "CIVIL", semester: 5, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "680 KB" },
  { id: "ce-5", code: "BEU-CE-S5", title: "BEU 5th Sem Civil Engineering Curriculum Syllabus", branch: "CIVIL", semester: 5, year: 2026, type: "syllabus", downloadUrl: "/documents/sample-syllabus.pdf", fileSize: "840 KB" },

  // ── MECH ──
  { id: "me-1", code: "PCC-ME301", title: "Thermodynamics & Heat Transfer Fundamentals", branch: "MECH", semester: 3, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.5 MB" },
  { id: "me-2", code: "PCC-ME401", title: "Fluid Mechanics & Hydraulic Machinery", branch: "MECH", semester: 4, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.7 MB" },
  { id: "me-3", code: "PCC-ME501", title: "Heat Transfer Operations", branch: "MECH", semester: 5, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.9 MB" },
  { id: "me-4", code: "PCC-ME502", title: "Design of Machine Elements (DME-I)", branch: "MECH", semester: 5, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "720 KB" },

  // ── EE ──
  { id: "ee-1", code: "PCC-EE301", title: "Electric Circuit Analysis & Synthesis", branch: "EE", semester: 3, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.3 MB" },
  { id: "ee-2", code: "PCC-EE401", title: "Electrical Machines - I", branch: "EE", semester: 4, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.6 MB" },
  { id: "ee-3", code: "PCC-EE501", title: "Power Systems - I Transmission & Distribution", branch: "EE", semester: 5, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "2.0 MB" },
  { id: "ee-4", code: "PCC-EE502", title: "Control Systems Engineering", branch: "EE", semester: 5, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "610 KB" },

  // ── ECE ──
  { id: "ec-1", code: "PCC-EC301", title: "Electronic Devices & Semiconductor Physics", branch: "ECE", semester: 3, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.4 MB" },
  { id: "ec-2", code: "PCC-EC401", title: "Analog Circuits & Linear Integrated ICs", branch: "ECE", semester: 4, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.7 MB" },
  { id: "ec-3", code: "PCC-EC501", title: "Digital Signal Processing (DSP)", branch: "ECE", semester: 5, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.8 MB" },
  { id: "ec-4", code: "PCC-EC502", title: "Electromagnetic Waves & Radiating Systems", branch: "ECE", semester: 5, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "640 KB" },
];

interface Props {
  searchQuery: string;
}

export const ResourceMatrix: React.FC<Props> = ({ searchQuery }) => {
  const [selectedBranch, setSelectedBranch] = useState<BranchCode>("CSE");
  const [selectedSem, setSelectedSem] = useState<SemesterNum>(3);
  const [selectedType, setSelectedType] = useState<MaterialCategory>("all");
  const [isFullSheetOpen, setIsFullSheetOpen] = useState(false);

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return BEU_PAPERS_DATASET.filter((item) => {
      if (q !== "") {
        return (
          item.title.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q) ||
          item.branch.toLowerCase().includes(q)
        );
      }

      const matchesBranch = item.branch === selectedBranch;
      const matchesSem = item.semester === selectedSem;
      const matchesType = selectedType === "all" || item.type === selectedType;

      return matchesBranch && matchesSem && matchesType;
    });
  }, [searchQuery, selectedBranch, selectedSem, selectedType]);

  const isGlobalSearchActive = searchQuery.trim().length > 0;

  return (
    <>
      <section className="space-y-6">
        {/* Header with Full Sheet Action */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Academic Repository Matrix
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Select branch, semester, and category to filter official BEU study material.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground font-mono hidden sm:inline">
              Showing <strong>{filteredItems.length}</strong> files
            </span>
            <button
              type="button"
              onClick={() => setIsFullSheetOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent text-primary border border-primary/20 text-xs font-bold hover:bg-accent/80 transition-colors cursor-pointer shadow-2xs"
            >
              <span>Open Full Sheet</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Filter Control Box */}
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs">
          {/* Branch Selector */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              1. Select Engineering Department
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {BRANCHES.map((b) => {
                const active = selectedBranch === b;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setSelectedBranch(b)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {b}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Semester Selector */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              2. Select Semester
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {SEMESTERS.map((sem) => {
                const active = selectedSem === sem;
                return (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => setSelectedSem(sem)}
                    className={`flex h-8 w-10 items-center justify-center rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    S{sem}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-semibold text-muted-foreground">Category:</span>
            {(["all", "syllabus", "pyq", "midsem"] as const).map((type) => {
              const active = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`rounded-lg px-2.5 py-1 text-xs capitalize transition-colors cursor-pointer ${
                    active
                      ? "bg-secondary text-secondary-foreground font-bold shadow-2xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  {type === "pyq" ? "BEU PYQs" : type === "midsem" ? "Mid-Sem Papers" : type}
                </button>
              );
            })}
          </div>
        </div>

        {/* Global Search Alert Pill */}
        {isGlobalSearchActive && (
          <div className="flex items-center justify-between rounded-xl bg-accent/40 border border-primary/20 px-4 py-2 text-xs text-foreground">
            <span>
              Search results for: <strong className="text-primary font-mono">&quot;{searchQuery}&quot;</strong> across all branches.
            </span>
            <span className="text-[11px] text-muted-foreground font-mono">
              {filteredItems.length} matches found
            </span>
          </div>
        )}

        {/* Embedded Results Table */}
        <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-border bg-muted/40 font-serif text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-3 px-4 sm:px-6">Course Code</th>
                <th className="py-3 px-4 sm:px-6">Subject / Material Title</th>
                <th className="py-3 px-4 sm:px-6">Department &amp; Sem</th>
                <th className="py-3 px-4 sm:px-6">Classification</th>
                <th className="py-3 px-4 sm:px-6">Exam Year</th>
                <th className="py-3 px-4 text-right sm:px-6">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-muted/30">
                    <td className="py-3.5 px-4 font-mono font-bold text-primary sm:px-6">
                      {item.code}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-foreground sm:px-6">
                      {item.title}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 font-mono text-xs text-muted-foreground">
                      <span className="font-bold text-foreground">{item.branch}</span> • S{item.semester}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6">
                      <span className="inline-flex rounded-md border border-primary/20 bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                        {item.type === "pyq" ? "BEU PYQ" : item.type === "midsem" ? "Mid-Sem" : "Syllabus"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-muted-foreground sm:px-6">
                      {item.year}
                    </td>
                    <td className="py-3.5 px-4 text-right sm:px-6">
                      <a
                        href={item.downloadUrl}
                        download
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1 text-xs font-bold text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground transition-all shadow-2xs"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>PDF</span>
                      </a>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-30 text-muted-foreground" />
                    <p className="font-semibold text-foreground text-sm">No Academic Documents Found</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      No files currently match Semester {selectedSem} for {selectedBranch} in category &quot;{selectedType}&quot;.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* The Full Sheet Modal */}
      <FullRepositorySheetModal
        isOpen={isFullSheetOpen}
        onClose={() => setIsFullSheetOpen(false)}
        initialBranch={selectedBranch}
      />
    </>
  );
};