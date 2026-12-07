"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, Clock, ArrowUpRight } from "lucide-react";
import { FullHolidaySheetModal } from "./FullHolidaySheetModal";
import { TimetableScheduleModal } from "./TimetableScheduleModal";
import {
  TIMETABLE_ACADEMIC_YEARS,
  TIMETABLE_ADMISSION_BATCHES,
  type TimetableFilterOptions,
  type TimetableRecord,
} from "@/types/timetable";
import type { AcademicCalendarRecord } from "@/types/academic-calendar";

const INITIAL_FILTERS: TimetableFilterOptions = {
  academicYears: [...TIMETABLE_ACADEMIC_YEARS],
  admissionBatches: [...TIMETABLE_ADMISSION_BATCHES],
};

interface TimetablesResponse {
  success: boolean;
  message?: string;
  timetables: TimetableRecord[];
  filters: TimetableFilterOptions;
}

interface AcademicCalendarResponse {
  success: boolean;
  message?: string;
  calendars: AcademicCalendarRecord[];
  filters: { years: number[] };
}

export const TimetableCalendar = () => {
  const [isHolidayModalOpen, setIsHolidayModalOpen] = useState(false);
  const [isTimetableModalOpen, setIsTimetableModalOpen] = useState(false);
  const [selectedTimetableId, setSelectedTimetableId] = useState("");
  const [academicYear, setAcademicYear] = useState("2026-2027");
  const [admissionBatch, setAdmissionBatch] = useState("ALL");
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [timetables, setTimetables] = useState<TimetableRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [calendarYear, setCalendarYear] = useState("2026");
  const [calendarYears, setCalendarYears] = useState<number[]>([]);
  const [calendar, setCalendar] = useState<AcademicCalendarRecord | null>(null);
  const [calendarLoading, setCalendarLoading] = useState(true);
  const [calendarError, setCalendarError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ academicYear, admissionBatch });

    fetch(`/api/timetables?${params}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const data = (await response.json()) as TimetablesResponse;
        if (!response.ok || !data.success || !Array.isArray(data.timetables) || !data.filters) {
          throw new Error(data.message || "Unable to load timetables.");
        }
        setTimetables(data.timetables);
        setFilters(data.filters);
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.name === "AbortError") return;
        setError(loadError instanceof Error ? loadError.message : "Unable to load timetables.");
        setTimetables([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [academicYear, admissionBatch]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ year: calendarYear });

    fetch(`/api/academic-calendar?${params}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = (await response.json()) as AcademicCalendarResponse;
        if (
          !response.ok ||
          !data.success ||
          !Array.isArray(data.calendars) ||
          !data.filters ||
          !Array.isArray(data.filters.years)
        ) {
          throw new Error(data.message || "Unable to load the academic calendar.");
        }
        setCalendarYears(data.filters.years);
        setCalendar(data.calendars[0] || null);
        if (data.filters.years.length > 0 && !data.filters.years.includes(Number(calendarYear))) {
          setCalendarYear(String(data.filters.years[0]));
        }
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.name === "AbortError") return;
        setCalendarError(loadError instanceof Error ? loadError.message : "Unable to load the academic calendar.");
        setCalendar(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setCalendarLoading(false);
      });

    return () => controller.abort();
  }, [calendarYear]);

  const branchGroups = useMemo(() => {
    const grouped = new Map<string, { name: string; records: TimetableRecord[] }>();
    for (const timetable of timetables) {
      const current = grouped.get(timetable.department.code) || {
        name: timetable.department.name,
        records: [],
      };
      current.records.push(timetable);
      grouped.set(timetable.department.code, current);
    }
    return [...grouped.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [timetables]);

  const openTimetable = (id: string) => {
    setSelectedTimetableId(id);
    setIsTimetableModalOpen(true);
  };

  const featuredEvents = useMemo(() => {
    if (!calendar) return [];
    const featured = calendar.events
      .filter((event) => event.isFeatured)
      .sort((a, b) => (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) - (b.featuredOrder ?? Number.MAX_SAFE_INTEGER));
    return (featured.length > 0 ? featured : calendar.events).slice(0, 5);
  }, [calendar]);

  return (
    <>
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Clock className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h3 className="font-serif text-base font-bold text-foreground">
                  Semester Class Timetables
                </h3>
                <p className="text-xs text-muted-foreground">
                  Published academic routines
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-semibold text-muted-foreground">
              Academic Year
              <select
                value={academicYear}
                onChange={(event) => {
                  setLoading(true);
                  setError(null);
                  setAcademicYear(event.target.value);
                }}
                className="w-full min-h-11 sm:min-h-10 rounded-lg border border-border bg-background px-3 py-2 text-base sm:text-sm text-foreground"
              >
                {filters.academicYears.map((year) => (
                  <option key={year} value={year}>{year.replace("-", "–")}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs font-semibold text-muted-foreground">
              Admission Batch
              <select
                value={admissionBatch}
                onChange={(event) => {
                  setLoading(true);
                  setError(null);
                  setAdmissionBatch(event.target.value);
                }}
                className="w-full min-h-11 sm:min-h-10 rounded-lg border border-border bg-background px-3 py-2 text-base sm:text-sm text-foreground"
              >
                <option value="ALL">All batches</option>
                {filters.admissionBatches.map((batch) => (
                  <option key={batch} value={batch}>{batch}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 divide-y divide-border/60">
            {loading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Loading published timetables…</p>
            ) : error ? (
              <p role="alert" className="py-8 text-center text-sm text-destructive">{error}</p>
            ) : branchGroups.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No published timetables match this academic year and admission batch.
              </p>
            ) : (
              branchGroups.map(([branchCode, group]) => (
                <div key={branchCode} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{group.name}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Branch {branchCode}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    {group.records.map((timetable) => (
                      <button
                        key={timetable.id}
                        type="button"
                        onClick={() => openTimetable(timetable.id)}
                        className="inline-flex min-h-11 sm:min-h-9 items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground shadow-2xs transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground cursor-pointer"
                      >
                        Sem {timetable.semester} · Batch {timetable.admissionBatch}
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-accent text-primary">
                <Calendar className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h3 className="font-serif text-base font-bold text-foreground">Academic Calendar &amp; Holidays</h3>
                <p className="text-xs text-muted-foreground truncate">
                  {calendar?.sourceLabel || `Published holiday calendar · ${calendarYear}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label className="sr-only" htmlFor="holiday-calendar-year">Calendar year</label>
              <select
                id="holiday-calendar-year"
                value={calendarYear}
                onChange={(event) => {
                  setCalendarLoading(true);
                  setCalendarError(null);
                  setCalendarYear(event.target.value);
                }}
                className="min-h-10 sm:min-h-8 rounded-lg border border-border bg-background px-2.5 py-1.5 text-base sm:text-xs text-foreground"
              >
                {calendarYears.length === 0 ? (
                  <option value={calendarYear}>{calendarYear}</option>
                ) : (
                  calendarYears.map((year) => <option key={year} value={year}>{year}</option>)
                )}
              </select>
              <button
                type="button"
                onClick={() => setIsHolidayModalOpen(true)}
                className="inline-flex min-h-10 sm:min-h-8 cursor-pointer items-center gap-1 px-2 text-xs font-semibold text-primary hover:underline"
              >
                <span>Full Sheet</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="mt-4 divide-y divide-border/60">
            {calendarLoading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Loading published calendar…</p>
            ) : calendarError ? (
              <p role="alert" className="py-8 text-center text-sm text-destructive">{calendarError}</p>
            ) : !calendar ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No published holiday calendar is available for {calendarYear}.
              </p>
            ) : (
              featuredEvents.map((holiday) => (
                <div key={holiday.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground sm:text-sm">{holiday.nameHindi}</p>
                    <span className="mt-0.5 inline-block rounded-sm bg-muted px-1.5 py-0.2 font-mono text-[10px] text-muted-foreground">
                      {holiday.category || (holiday.isVacation ? "Vacation" : "Holiday")}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-medium text-muted-foreground shrink-0">
                    {holiday.dateLabel} {calendar.calendarYear}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <FullHolidaySheetModal
        isOpen={isHolidayModalOpen}
        onClose={() => setIsHolidayModalOpen(false)}
        calendar={calendar}
        year={Number(calendarYear)}
        loading={calendarLoading}
        error={calendarError}
      />

      <TimetableScheduleModal
        key={selectedTimetableId}
        isOpen={isTimetableModalOpen}
        onClose={() => setIsTimetableModalOpen(false)}
        initialTimetableId={selectedTimetableId}
        timetables={timetables}
      />
    </>
  );
};
