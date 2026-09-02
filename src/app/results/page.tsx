"use client";

import React from "react";
import Link from "next/link";
import { buildBEUResultUrl } from "@/lib/beuRedirect";
import { beuExamDirectory } from "@/data/beuResults";

import {
  ExternalLink,
  Calendar,
  GraduationCap,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

export default function ResultsHubPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors">
      {/* Header Banner */}
      <section className="border-b border-border bg-card py-10 transition-colors">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-400 mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>

          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600/10 border border-indigo-600/20 px-3 py-0.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-3 w-3" /> BEU Patna Official Directory
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            University Examination Results
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Select your semester examination below for instant secure redirection to official scorecards.
          </p>
        </div>
      </section>

      {/* Main Table Directory */}
      <main className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="overflow-x-auto rounded-3xl border border-border bg-card shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/50 font-bold uppercase text-muted-foreground">
              <tr>
                <th className="p-4">Examination Name</th>
                <th className="p-4">Batch / Session</th>
                <th className="p-4">Exam Held</th>
                <th className="p-4">Published Date</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {beuExamDirectory.map((item) => {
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
                    className="transition-colors hover:bg-muted/20"
                  >
                    <td className="p-4 font-bold text-foreground">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-indigo-600 shrink-0" />
                        <span>{item.title}</span>
                        {item.isLatest && (
                          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                            LATEST
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="p-4 font-mono font-semibold text-muted-foreground">
                      {item.batch}
                    </td>

                    <td className="p-4 text-foreground font-medium">
                      {item.examHeld}
                    </td>

                    <td className="p-4 text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                        <span>{item.publishedDate}</span>
                      </div>
                    </td>

                    <td className="p-4 text-right">
                      <a
                        href={targetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 font-bold text-white shadow-sm transition-all hover:bg-indigo-700"
                      >
                        <span>Check Result</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}