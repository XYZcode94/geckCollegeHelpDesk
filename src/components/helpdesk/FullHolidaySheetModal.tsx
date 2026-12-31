"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  List,
  Palmtree,
  Printer,
  Search,
  X,
} from "lucide-react";
import type { AcademicCalendarEventRecord, AcademicCalendarRecord } from "@/types/academic-calendar";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  calendar: AcademicCalendarRecord | null;
  year: number;
  loading: boolean;
  error: string | null;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function parseMonthIndex(raw: string): number | null {
  const lower = raw.toLowerCase();
  for (let i = 0; i < MONTH_NAMES.length; i++) {
    const full = MONTH_NAMES[i].toLowerCase();
    const short = full.slice(0, 3);
    if (lower.includes(full) || new RegExp(`\\b${short}\\b`).test(lower)) {
      return i;
    }
  }
  return null;
}

/**
 * Extracts day-of-month integers covered by a dateLabel such as
 * "26 Jan", "14–16 Mar", "01-05 Jun", etc.
 */
function parseDaysInMonth(dateLabel: string, fallbackMonth: string, targetMonth: number): number[] {
  const detectedMonth = parseMonthIndex(dateLabel) ?? parseMonthIndex(fallbackMonth);
  if (detectedMonth !== targetMonth) return [];

  const rangeMatch = dateLabel.match(/\b(\d{1,2})\s*(?:[-–—]|to)\s*(\d{1,2})\b/i);
  if (rangeMatch) {
    const start = Math.max(1, Math.min(31, Number(rangeMatch[1])));
    const end = Math.max(start, Math.min(31, Number(rangeMatch[2])));
    const days: number[] = [];
    for (let d = start; d <= end; d++) days.push(d);
    return days;
  }

  const singleMatch = dateLabel.match(/\b(\d{1,2})\b/);
  if (singleMatch) {
    const d = Number(singleMatch[1]);
    if (d >= 1 && d <= 31) return [d];
  }
  return [];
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
  const [viewMode, setViewMode] = useState<"CALENDAR" | "LIST">("CALENDAR");
  const [activeMonth, setActiveMonth] = useState(() => new Date().getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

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

  const monthData = useMemo(() => {
    const firstDay = new Date(year, activeMonth, 1).getDay();
    const daysInMonth = new Date(year, activeMonth + 1, 0).getDate();
    const eventsByDay = new Map<number, AcademicCalendarEventRecord[]>();
    const monthEvents: AcademicCalendarEventRecord[] = [];

    for (const ev of filtered) {
      const mIdx = parseMonthIndex(ev.month) ?? parseMonthIndex(ev.dateLabel);
      if (mIdx === activeMonth) {
        monthEvents.push(ev);
      }
      const days = parseDaysInMonth(ev.dateLabel, ev.month, activeMonth);
      for (const d of days) {
        if (d <= daysInMonth) {
          const list = eventsByDay.get(d) || [];
          list.push(ev);
          eventsByDay.set(d, list);
        }
      }
    }

    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);

    return { cells, eventsByDay, monthEvents };
  }, [filtered, activeMonth, year]);

  const displayedMonthEvents =
    selectedDay !== null
      ? monthData.eventsByDay.get(selectedDay) || []
      : monthData.monthEvents;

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
      <div className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        {/* Header */}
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

        {/* Controls Bar */}
        <div className="flex flex-col items-stretch sm:items-center justify-between gap-2.5 border-b border-border bg-card p-3 sm:p-4 sm:flex-row">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search holiday or date..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full min-h-9 rounded-xl border border-border bg-background py-1.5 pl-9 pr-3 text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSelectedFilter("ALL")}
                className={`min-h-8 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedFilter === "ALL"
                    ? "bg-primary/15 text-primary border border-primary/25"
                    : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent"
                }`}
              >
                All ({calendar?.events.length ?? 0})
              </button>
              <button
                type="button"
                onClick={() => setSelectedFilter("VACATION")}
                className={`inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedFilter === "VACATION"
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30"
                    : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent"
                }`}
              >
                <Palmtree className="h-3 w-3" />
                <span>Vacations</span>
              </button>
            </div>

            {/* Calendar / List Toggle */}
            <div className="inline-flex items-center rounded-xl border border-border bg-muted/40 p-1 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode("CALENDAR")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                  viewMode === "CALENDAR"
                    ? "bg-card text-foreground shadow-2xs border border-border"
                    : "text-muted-foreground hover:text-foreground border border-transparent"
                }`}
              >
                <Calendar className="h-3.5 w-3.5 text-primary" />
                <span>Calendar</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("LIST")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                  viewMode === "LIST"
                    ? "bg-card text-foreground shadow-2xs border border-border"
                    : "text-muted-foreground hover:text-foreground border border-transparent"
                }`}
              >
                <List className="h-3.5 w-3.5 text-primary" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-5">
          {loading ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              Loading published calendar…
            </div>
          ) : error ? (
            <div role="alert" className="py-12 text-center text-xs text-destructive">
              {error}
            </div>
          ) : viewMode === "CALENDAR" ? (
            <div className="space-y-4">
              {/* Month Navigator */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveMonth((m) => (m === 0 ? 11 : m - 1));
                    setSelectedDay(null);
                  }}
                  aria-label="Previous month"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background hover:bg-muted transition cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="text-center">
                  <h3 className="font-serif text-lg font-bold text-foreground">
                    {MONTH_NAMES[activeMonth]} {year}
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    {monthData.monthEvents.length}{" "}
                    {monthData.monthEvents.length === 1 ? "event" : "events"} this month
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveMonth((m) => (m === 11 ? 0 : m + 1));
                    setSelectedDay(null);
                  }}
                  aria-label="Next month"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background hover:bg-muted transition cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Month Grid */}
              <div className="overflow-hidden rounded-2xl border border-border bg-background">
                <div className="grid grid-cols-7 border-b border-border bg-muted/40">
                  {WEEKDAYS.map((wd, idx) => (
                    <div
                      key={wd}
                      className={`py-2 text-center text-[10px] font-bold uppercase tracking-wider ${
                        idx === 0 ? "text-rose-500" : "text-muted-foreground"
                      }`}
                    >
                      {wd}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7">
                  {monthData.cells.map((day, idx) => {
                    if (day === null) {
                      return (
                        <div
                          key={`empty-${idx}`}
                          className="h-12 sm:h-14 border-b border-r border-border/60 bg-muted/15"
                        />
                      );
                    }
                    const events = monthData.eventsByDay.get(day) || [];
                    const hasVacation = events.some((e) => e.isVacation);
                    const hasHoliday = events.length > 0;
                    const isSunday = idx % 7 === 0;
                    const isSelected = selectedDay === day;

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelectedDay(isSelected ? null : day)}
                        className={`relative h-12 sm:h-14 border-b border-r border-border/60 p-1.5 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : hasVacation
                              ? "bg-amber-500/12 hover:bg-amber-500/20"
                              : hasHoliday
                                ? "bg-primary/10 hover:bg-primary/18"
                                : "hover:bg-muted/40"
                        }`}
                      >
                        <span
                          className={`text-xs font-mono font-bold ${
                            isSelected
                              ? "text-primary-foreground"
                              : hasHoliday
                                ? "text-foreground"
                                : isSunday
                                  ? "text-rose-500"
                                  : "text-foreground/80"
                          }`}
                        >
                          {day}
                        </span>
                        {hasHoliday && (
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isSelected
                                ? "bg-primary-foreground"
                                : hasVacation
                                  ? "bg-amber-500"
                                  : "bg-primary"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-4 px-1 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  Holiday / Event
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  Vacation Period
                </span>
                {selectedDay !== null && (
                  <button
                    type="button"
                    onClick={() => setSelectedDay(null)}
                    className="ml-auto font-bold text-primary hover:underline cursor-pointer"
                  >
                    Show all {MONTH_NAMES[activeMonth]} events
                  </button>
                )}
              </div>

              {/* Selected Day / Month Event Cards */}
              {displayedMonthEvents.length > 0 ? (
                <div className="space-y-2">
                  {displayedMonthEvents.map((item) => (
                    <div
                      key={item.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 transition-all ${
                        item.isVacation
                          ? "border-amber-500/35 bg-amber-500/10"
                          : "border-border bg-background"
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0 flex-1 pr-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-foreground">{item.nameHindi}</span>
                          {item.isVacation && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:text-amber-400">
                              <Palmtree className="h-2.5 w-2.5" /> Vacation
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-muted-foreground">{item.nameEnglish}</p>
                      </div>
                      <span className="inline-block rounded-lg border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold text-foreground shrink-0">
                        {item.dateLabel}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                  {selectedDay !== null
                    ? `No scheduled holidays on ${selectedDay} ${MONTH_NAMES[activeMonth]}.`
                    : `No holidays or vacations recorded for ${MONTH_NAMES[activeMonth]} ${year}.`}
                </div>
              )}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              {calendar
                ? "No holidays match your search query."
                : `No published holidays are available for ${year}.`}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((item) => (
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
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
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
