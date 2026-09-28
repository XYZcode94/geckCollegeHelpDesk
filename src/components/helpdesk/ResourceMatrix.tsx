"use client";

import { useState } from "react";
import { Download, Filter } from "lucide-react";

const BRANCHES = ["CSE", "AIML", "ECE", "EE", "MECH", "CIVIL"] as const;
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

interface AcademicItem {
  id: string;
  code: string;
  title: string;
  branch: typeof BRANCHES[number];
  semester: typeof SEMESTERS[number];
  year: number;
  type: "syllabus" | "pyq" | "midsem";
  downloadUrl: string;
}

const DUMMY_PAPERS: AcademicItem[] = [
  { id: "1", code: "CS301", title: "Data Structures & Algorithms", branch: "CSE", semester: 3, year: 2025, type: "pyq", downloadUrl: "#" },
  { id: "2", code: "CS301", title: "Data Structures Mid-Sem Exam", branch: "CSE", semester: 3, year: 2025, type: "midsem", downloadUrl: "#" },
  { id: "3", code: "AI302", title: "Python for Machine Learning", branch: "AIML", semester: 3, year: 2025, type: "pyq", downloadUrl: "#" },
  { id: "4", code: "BEU-CS", title: "Complete BEU 3rd Sem Syllabus", branch: "CSE", semester: 3, year: 2026, type: "syllabus", downloadUrl: "#" },
  { id: "5", code: "EE401", title: "Network Analysis & Transmission", branch: "EE", semester: 4, year: 2024, type: "pyq", downloadUrl: "#" },
  { id: "6", code: "CE501", title: "Structural Mechanics & Analysis", branch: "CIVIL", semester: 5, year: 2024, type: "midsem", downloadUrl: "#" },
];

export const ResourceMatrix = ({ searchQuery }: { searchQuery: string }) => {
  const [selectedBranch, setSelectedBranch] = useState<string>("CSE");
  const [selectedSem, setSelectedSem] = useState<number>(3);
  const [selectedType, setSelectedType] = useState<"all" | "syllabus" | "pyq" | "midsem">("all");

  const filteredItems = DUMMY_PAPERS.filter((item) => {
    const matchesSearch = searchQuery === "" || 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.code.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (searchQuery !== "") return matchesSearch;

    return (
      item.branch === selectedBranch &&
      item.semester === selectedSem &&
      (selectedType === "all" || item.type === selectedType)
    );
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="font-serif text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Academic Repository Matrix
        </h2>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Select branch, semester, and category to filter official study material.
        </p>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
        <div>
          <label className="text-xs font-semibold text-muted-foreground">SELECT BRANCH</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {BRANCHES.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBranch(b)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  selectedBranch === b
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "border border-border bg-background text-muted-foreground hover:bg-muted"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground">SELECT SEMESTER</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {SEMESTERS.map((sem) => (
              <button
                key={sem}
                type="button"
                onClick={() => setSelectedSem(sem)}
                className={`flex h-8 w-9 items-center justify-center rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedSem === sem
                    ? "bg-foreground text-background shadow-xs"
                    : "border border-border bg-background text-muted-foreground hover:bg-muted"
                }`}
              >
                S{sem}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
          <Filter className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs font-semibold text-muted-foreground">Category:</span>
          {(["all", "syllabus", "pyq", "midsem"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`rounded-md px-2.5 py-1 text-xs capitalize transition-colors cursor-pointer ${
                selectedType === type
                  ? "bg-secondary text-secondary-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {type === "pyq" ? "BEU PYQs" : type === "midsem" ? "Mid-Sem Papers" : type}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-border bg-muted/40 font-serif text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="py-3 px-4 sm:px-6">Course Code</th>
              <th className="py-3 px-4 sm:px-6">Subject / Material Title</th>
              <th className="py-3 px-4 sm:px-6">Category</th>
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
                  <td className="py-3.5 px-4 sm:px-6">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      item.type === "syllabus"
                        ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                        : item.type === "pyq"
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        : "bg-purple-500/10 text-purple-600 dark:text-purple-400"
                    }`}>
                      {item.type}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-muted-foreground sm:px-6">
                    {item.year}
                  </td>
                  <td className="py-3.5 px-4 text-right sm:px-6">
                    <a
                      href={item.downloadUrl}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </a>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-10 text-center text-muted-foreground">
                  No documents found matching this filter criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};