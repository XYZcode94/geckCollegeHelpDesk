"use client";

import React, { useState, useMemo } from "react";
import { BackToHome } from "@/components/navigation/BackToHome";
import { buildBEUResultUrl } from "@/lib/beuRedirect";
import {
  ExternalLink,
  Calendar,
  GraduationCap,
  Sparkles,
  Search,
  CheckCircle2,
  AlertCircle,
  Building2,
} from "lucide-react";

export interface BEUExamItem {
  id: string;
  title: string;
  semesterNumber: number;
  sessionYear: string;
  batch: string;
  examHeld: string;
  publishedDate: string;
  examId: string;
  isLatest?: boolean;
}

interface Props {
  initialExams: BEUExamItem[];
}

export function ResultsHubClientView({ initialExams }: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("ALL");

  const filteredExams = useMemo(() => {
    return initialExams.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.batch.toLowerCase().includes(q) ||
        item.examHeld.toLowerCase().includes(q) ||
        item.examId.toLowerCase().includes(q);

      const matchesSemester =
        selectedSemester === "ALL" ||
        String(item.semesterNumber) === selectedSemester;

      return matchesSearch && matchesSemester;
    });
  }, [initialExams, searchQuery, selectedSemester]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors duration-300">
      {/* ── 1. Unified Institutional Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BackToHome currentPage="University Results" />

          <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Sparkles className="h-3 w-3" />
                  BEU Patna Examination Desk
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-muted border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground font-mono">
                  Official Scorecard Portal
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> BEU Encrypted Redirect
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
                University Examination Results &amp; Scorecards
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                Official semester grade cards, back-paper results, and provisional marksheet archives affiliated with Bihar Engineering University (BEU), Patna.
              </p>
            </div>

            <div className="hidden sm:flex items-center gap-2 self-start md:self-auto px-3 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <Building2 className="h-4 w-4 text-primary" />
              <span>Institute Code: <strong>GEC Kishanganj (116)</strong></span>
            </div>
          </div>
        </div>
      </header>

      {/* ── 2. Filters & Directory ── */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-6">
        {/* Search & Filter Toolbar */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by semester, batch, or session..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-muted-foreground/60"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            {["ALL", "1", "2", "3", "4", "5", "6", "7", "8"].map((sem) => {
              const active = selectedSemester === sem;
              return (
                <button
                  key={sem}
                  onClick={() => setSelectedSemester(sem)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground border border-transparent"
                  }`}
                >
                  {sem === "ALL" ? "All Semesters" : `Sem ${sem}`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Count & Advisory Strip */}
        <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
          <span>
            Found <strong className="font-semibold text-foreground">{filteredExams.length}</strong> examination schedules
          </span>
          <span className="font-mono text-[11px] hidden sm:inline">Affiliation: Bihar Engineering University, Patna</span>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/40 font-bold uppercase text-[10px] text-muted-foreground tracking-wider">
              <tr>
                <th className="py-3 px-4">Examination Specification</th>
                <th className="py-3 px-4">Batch / Session</th>
                <th className="py-3 px-4">Exam Schedule</th>
                <th className="py-3 px-4">Publication Date</th>
                <th className="py-3 px-4 text-right">Official Verification</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {filteredExams.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-muted-foreground">
                    <AlertCircle className="h-6 w-6 mx-auto mb-2 opacity-50" />
                    No semester results found matching your search query.
                  </td>
                </tr>
              ) : (
                filteredExams.map((item) => {
                  const targetUrl = buildBEUResultUrl({
                    semesterNumber: item.semesterNumber,
                    sessionYear: item.sessionYear,
                    examHeld: item.examHeld,
                    examId: item.examId,
                    title: item.title,
                  });

                  return (
                    <tr
                      key={item.id}
                      className="group transition-colors hover:bg-muted/30"
                    >
                      <td className="py-4 px-4 font-bold text-foreground">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <GraduationCap className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="block font-bold text-foreground group-hover:text-primary transition-colors">
                              {item.title}
                            </span>
                            {item.isLatest && (
                              <span className="inline-flex items-center mt-0.5 rounded-sm bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                                LATEST DECLARATION
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 font-mono font-semibold text-muted-foreground">
                        {item.batch}
                      </td>

                      <td className="py-4 px-4 text-foreground font-medium">
                        {item.examHeld}
                      </td>

                      <td className="py-4 px-4 text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
                          <span>{item.publishedDate}</span>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <a
                          href={targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-bold text-foreground shadow-xs transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground group-hover:border-primary/40 cursor-pointer"
                        >
                          <span>Open Scorecard</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="grid grid-cols-1 gap-3.5 md:hidden">
          {filteredExams.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-border bg-card text-muted-foreground text-xs">
              No examination results match your search.
            </div>
          ) : (
            filteredExams.map((item) => {
              const targetUrl = buildBEUResultUrl({
                semesterNumber: item.semesterNumber,
                sessionYear: item.sessionYear,
                examHeld: item.examHeld,
                examId: item.examId,
                title: item.title,
              });

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      {item.isLatest && (
                        <span className="inline-flex items-center rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                          Latest Declaration
                        </span>
                      )}
                      <h2 className="text-sm font-bold text-foreground">
                        {item.title}
                      </h2>
                    </div>
                    <span className="font-mono text-[10px] bg-muted px-2 py-0.5 rounded border border-border font-semibold text-muted-foreground shrink-0">
                      Sem {item.semesterNumber}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground pt-1 border-t border-border">
                    <div>
                      <span className="block text-[9px] uppercase font-bold text-muted-foreground/70">Batch</span>
                      <span className="font-mono font-semibold text-foreground">{item.batch}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase font-bold text-muted-foreground/70">Conducted</span>
                      <span className="text-foreground">{item.examHeld}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-border flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.publishedDate}
                    </span>
                    <a
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 transition cursor-pointer"
                    >
                      <span>Get Result</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}