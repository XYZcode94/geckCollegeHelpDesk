"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { BackToHome } from "@/components/navigation/BackToHome";
import {
  Building2,
  ArrowRight,
  FlaskConical,
  Search,
  CheckCircle2,
  Layers,
} from "lucide-react";

export interface DepartmentListItem {
  id: string;
  slug?: string | null;
  code: string;
  name: string;
  overview: string;
  hodName: string;
  establishedYear: number;
  intakeCapacity: number;
  labs: string[];
}

interface Props {
  initialDepartments: DepartmentListItem[];
}

export function DepartmentsClientView({ initialDepartments }: Props) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDepartments = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return initialDepartments;

    return initialDepartments.filter((dept) => {
      return (
        dept.name.toLowerCase().includes(q) ||
        dept.code.toLowerCase().includes(q) ||
        dept.overview.toLowerCase().includes(q) ||
        dept.hodName.toLowerCase().includes(q)
      );
    });
  }, [initialDepartments, searchQuery]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* ── 1. Unified Institutional Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BackToHome currentPage="Academic Departments" />

          <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Layers className="h-3 w-3" />
                  Academic Disciplines
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-muted border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground font-mono">
                  B.Tech programs &amp; academic support
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> AICTE-approved programs • BEU-affiliated
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
                Academic Departments
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                Explore the college&apos;s engineering programs, academic support, curricula, and department profiles.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <Building2 className="h-4 w-4 text-primary shrink-0" />
              <span>
                <strong>{initialDepartments.length}</strong> Academic Departments
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ── 2. Directory Content & Search ── */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-8">
        {/* Search Bar */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by branch name, code (CSE, AIML...), or HOD..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background pl-10 pr-4 py-2 text-base sm:text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-[border-color,box-shadow] placeholder:text-muted-foreground"
            />
          </div>

          <span className="text-xs text-muted-foreground self-start sm:self-auto px-1">
            Displaying <strong className="font-semibold text-foreground">{filteredDepartments.length}</strong> of {initialDepartments.length} Departments
          </span>
        </div>

        {/* Departments Grid */}
        {filteredDepartments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-muted text-muted-foreground">
              <Building2 className="h-6 w-6" />
            </div>
            <h2 className="text-sm font-bold text-foreground">No matching departments</h2>
            <p className="mx-auto max-w-sm text-xs text-muted-foreground">
              No academic department matched &ldquo;{searchQuery.trim()}&rdquo;. Try searching by branch code (e.g., CSE, CE, EE) or clear the filter.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-1 inline-flex min-h-9 items-center justify-center rounded-xl border border-border bg-card px-4 py-1.5 text-xs font-semibold text-foreground transition-[background-color,border-color,transform] hover:border-primary/50 hover:bg-muted active:scale-[0.97] cursor-pointer"
            >
              Clear search
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDepartments.map((dept) => {
            const targetUrl = `/departments/${dept.slug || dept.code.toLowerCase() || dept.id}`;

            return (
              <Link
                key={dept.id}
                href={targetUrl}
                className="group rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md transition-[transform,border-color,box-shadow] duration-200 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Header Strip: Code Badge & Intake */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                    <span className="font-mono text-xs font-bold text-foreground px-2.5 py-0.5 rounded bg-muted border border-border">
                      {dept.code}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-muted-foreground">
                        Est. {dept.establishedYear}
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {dept.intakeCapacity > 0
                          ? `${dept.intakeCapacity} Seats/Yr`
                          : "No B.Tech intake"}
                      </span>
                    </div>
                  </div>

                  {/* Name & Overview */}
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                      {dept.name}
                    </h2>
                    <p className="mt-2 text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                      {dept.overview}
                    </p>
                  </div>

                  {/* Labs Chip Preview */}
                  {dept.labs && dept.labs.length > 0 && (
                    <div className="pt-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                        Key Laboratories:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {dept.labs.slice(0, 2).map((lab, lIdx) => (
                          <span
                            key={lIdx}
                            className="inline-flex items-center gap-1 rounded-md bg-muted/50 border border-border px-2 py-0.5 text-[10px] text-muted-foreground truncate max-w-[220px]"
                          >
                            <FlaskConical className="h-3 w-3 text-primary shrink-0" />
                            <span className="truncate">{lab}</span>
                          </span>
                        ))}
                        {dept.labs.length > 2 && (
                          <span className="text-[10px] font-mono text-muted-foreground self-center">
                            +{dept.labs.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Footer */}
                <div className="mt-6 pt-3.5 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-primary">
                  <span className="text-[11px] font-medium text-muted-foreground truncate max-w-full sm:max-w-[180px]">
                    Department Head: {dept.hodName}
                  </span>
                  <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform shrink-0">
                    <span>Explore Department</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
        )}
      </main>
    </div>
  );
}