"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Download,
  Palmtree,
  Printer,
  Search,
  X,
} from "lucide-react";
import type { AcademicCalendarRecord } from "@/types/academic-calendar";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  calendar: AcademicCalendarRecord | null;
  year: number;
  loading: boolean;
  error: string | null;
}

export const FullHolidaySheetModal: React.FC<Props> = ({
  isOpen,
  onClose,
  calendar,
  year,
  loading,
  error,
}) => {
  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "VACATION">("ALL");

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim();
    return (calendar?.events ?? []).filter((item) => {
      const matchesSearch =
        !query ||
        item.nameHindi.toLowerCase().includes(query) ||
        item.nameEnglish.toLowerCase().includes(query) ||
        item.dateLabel.toLowerCase().includes(query) ||
        item.month.toLowerCase().includes(query);
      const matchesFilter = selectedFilter === "ALL" || item.isVacation;
      return matchesSearch && matchesFilter;
    });
  }, [calendar, search, selectedFilter]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-2 backdrop-blur-md animate-in fade-in duration-150 sm:p-6">
      <div className="relative flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/30 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Calendar className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="rounded border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
                  Calendar · {year}
                </span>
                <span className="hidden text-[11px] text-muted-foreground sm:inline">
                  {calendar?.sourceLabel || "Published academic calendar"}
                </span>
              </div>
              <h2 className="mt-0.5 font-serif text-base font-bold text-foreground sm:text-xl truncate">
                {calendar?.title || `No published calendar for ${year}`}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {calendar?.pdfUrl && (
              <a
                href={calendar.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">PDF</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col items-stretch sm:items-center justify-between gap-3 border-b border-border bg-card p-3 sm:p-4 sm:flex-row">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search holiday, festival, or date..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full min-h-10 sm:min-h-8 rounded-xl border border-border bg-background py-1.5 pl-9 pr-3 text-base sm:text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedFilter("ALL")}
              className={`min-h-10 sm:min-h-8 rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                selectedFilter === "ALL"
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              All ({calendar?.events.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("VACATION")}
              className={`inline-flex min-h-10 sm:min-h-8 items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                selectedFilter === "VACATION"
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Palmtree className="h-3 w-3" />
              <span>Vacations Only</span>
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 space-y-2.5 overflow-y-auto overscroll-contain p-3 sm:p-6">
          {loading ? (
            <div className="py-12 text-center text-xs text-muted-foreground">Loading published calendar…</div>
          ) : error ? (
            <div role="alert" className="py-12 text-center text-xs text-destructive">{error}</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              {calendar ? "No holidays match your search query." : `No published holidays are available for ${year}.`}
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3.5 transition-all ${
                  item.isVacation
                    ? "border-primary/40 bg-accent/30 hover:border-primary/60"
                    : "border-border bg-background hover:bg-muted/30"
                }`}
              >
                <div className="space-y-0.5 min-w-0 flex-1 pr-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-foreground">{item.nameHindi}</span>
                    {item.isVacation && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-bold text-primary">
                        <Palmtree className="h-2.5 w-2.5" /> Vacation
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-muted-foreground">{item.nameEnglish}</p>
                </div>

                <div className="shrink-0 text-right">
                  <span className="inline-block rounded-lg border border-border bg-card px-3 py-1 font-mono text-xs font-bold text-foreground shadow-2xs">
                    {item.dateLabel}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/20 px-4 sm:px-6 py-3 text-xs text-muted-foreground">
          <span className="font-medium">
            {calendar?.isVerified ? "Official calendar content verified" : "Published academic calendar"}
          </span>
          <span className="font-mono text-[11px]">GEC Kishanganj</span>
        </div>
      </div>
    </div>
  );
};
