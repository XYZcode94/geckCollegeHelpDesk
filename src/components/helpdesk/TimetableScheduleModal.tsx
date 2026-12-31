"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Clock,
  Download,
  FlaskConical,
  LayoutGrid,
  List,
  MapPin,
  Printer,
  UserCheck,
  X,
} from "lucide-react";
import { TIMETABLE_DAYS, type TimetableDay, type TimetableRecord } from "@/types/timetable";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialTimetableId: string;
  timetables: TimetableRecord[];
}

function formatDay(day: TimetableDay) {
  return day.charAt(0) + day.slice(1).toLowerCase();
}

function formatShortDay(day: TimetableDay) {
  return day.slice(0, 3);
}

export const TimetableScheduleModal: React.FC<Props> = ({
  isOpen,
  onClose,
  initialTimetableId,
  timetables,
}) => {
  const [selectedTimetableId, setSelectedTimetableId] = useState(initialTimetableId);
  const [selectedDay, setSelectedDay] = useState<TimetableDay | null>(null);
  const [viewMode, setViewMode] = useState<"MATRIX" | "LIST">("MATRIX");

  const activeRoutine = useMemo(
    () => timetables.find(({ id }) => id === selectedTimetableId) || timetables[0],
    [selectedTimetableId, timetables]
  );

  const activeDay =
    selectedDay && activeRoutine?.periods.some(({ day }) => day === selectedDay)
      ? selectedDay
      : activeRoutine?.periods[0]?.day || "MONDAY";

  const activeDayPeriods = useMemo(
    () => activeRoutine?.periods.filter(({ day }) => day === activeDay) || [],
    [activeRoutine, activeDay]
  );

  // Build ordered slots and cell lookup for the Matrix Table view
  const matrixData = useMemo(() => {
    const periods = activeRoutine?.periods ?? [];
    const slotMap = new Map<number, string>();
    const cellMap = new Map<string, (typeof periods)[number]>();

    for (const p of periods) {
      if (!slotMap.has(p.slot)) {
        slotMap.set(p.slot, p.time);
      }
      cellMap.set(`${p.day}:${p.slot}`, p);
    }

    const slots = Array.from(slotMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([slot, time]) => ({ slot, time }));

    const activeDays = TIMETABLE_DAYS.filter((day) =>
      periods.some((p) => p.day === day)
    );

    return { slots, activeDays, cellMap };
  }, [activeRoutine]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !activeRoutine) return null;

  const selectRoutine = (routine: TimetableRecord) => {
    setSelectedTimetableId(routine.id);
    setSelectedDay(routine.periods[0]?.day || "MONDAY");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-2 backdrop-blur-md animate-in fade-in duration-200 sm:p-6">
      <div className="relative flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap justify-between gap-2 border-b border-border bg-muted/30 px-4 py-3.5 sm:px-6 sm:py-4 sm:items-center">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Clock className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
                  {activeRoutine.academicYear.replace("-", "–")} · Batch {activeRoutine.admissionBatch}
                </span>
                <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
                  Semester {activeRoutine.semester} Routine
                </span>
              </div>
              <h2 className="mt-0.5 font-serif text-base font-bold text-foreground sm:text-lg truncate">
                {activeRoutine.department.name} Timetable
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-10 sm:min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
            {activeRoutine.pdfUrl && (
              <a
                href={activeRoutine.pdfUrl}
                download={activeRoutine.pdfName || true}
                target={activeRoutine.pdfUrl.startsWith("http") ? "_blank" : undefined}
                rel={activeRoutine.pdfUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg bg-primary px-2.5 sm:px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-2xs transition-all hover:opacity-90"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden min-[380px]:inline">Download PDF</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 sm:h-8 sm:w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Close timetable"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Routine Switcher + View Mode Toggle */}
        <div className="flex flex-col items-stretch justify-between gap-3 border-b border-border bg-card p-3 sm:p-4 lg:flex-row lg:items-center">
          <div className="flex w-full items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none lg:w-auto lg:pb-0">
            {timetables.map((routine) => {
              const active = routine.id === activeRoutine.id;
              return (
                <button
                  key={routine.id}
                  type="button"
                  onClick={() => selectRoutine(routine)}
                  className={`shrink-0 min-h-9 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "border border-transparent bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {routine.department.code} · S{routine.semester} · B{routine.admissionBatch}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {activeRoutine.roomNo && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-primary" /> {activeRoutine.roomNo}
                </span>
              )}
              {activeRoutine.classCoordinator && (
                <span className="flex items-center gap-1">
                  <UserCheck className="h-3.5 w-3.5 text-primary" /> Coord: {activeRoutine.classCoordinator}
                </span>
              )}
            </div>

            {/* Matrix / List Toggle */}
            <div className="inline-flex items-center rounded-xl border border-border bg-muted/40 p-1 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode("MATRIX")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                  viewMode === "MATRIX"
                    ? "bg-card text-foreground shadow-2xs border border-border"
                    : "text-muted-foreground hover:text-foreground border border-transparent"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5 text-primary" />
                <span>Matrix</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("LIST")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                  viewMode === "LIST"
                    ? "bg-card text-foreground shadow-2xs border border-border"
                    : "text-muted-foreground hover:text-foreground border border-transparent"
                }`}
              >
                <List className="h-3.5 w-3.5 text-primary" />
                <span>Day List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Day Tabs (List View Only) */}
        {viewMode === "LIST" && (
          <div className="flex items-center gap-2 overflow-x-auto border-b border-border bg-muted/20 px-4 sm:px-6 pt-2 pb-0 scrollbar-none">
            {TIMETABLE_DAYS.map((day) => {
              const active = activeDay === day;
              const hasSchedule = activeRoutine.periods.some((period) => period.day === day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  disabled={!hasSchedule}
                  className={`min-h-11 sm:min-h-9 cursor-pointer whitespace-nowrap border-b-2 px-3 py-2 text-xs font-bold transition-all ${
                    active
                      ? "border-primary font-black text-primary"
                      : hasSchedule
                        ? "border-transparent text-muted-foreground hover:text-foreground"
                        : "cursor-not-allowed border-transparent text-muted-foreground/60"
                  }`}
                >
                  {formatDay(day)}
                </button>
              );
            })}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
          {viewMode === "MATRIX" ? (
            matrixData.slots.length > 0 ? (
              <div className="overflow-x-auto rounded-2xl border border-border bg-background shadow-2xs">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      <th className="sticky left-0 z-10 w-[122px] bg-muted/95 backdrop-blur-sm border-r border-border px-3 py-2.5 text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
                        Time / Slot
                      </th>
                      {matrixData.activeDays.map((day) => (
                        <th
                          key={day}
                          className="border-r last:border-r-0 border-border px-2.5 py-2.5 text-center text-[11px] font-bold uppercase tracking-wider text-foreground"
                        >
                          <span className="hidden md:inline">{formatDay(day)}</span>
                          <span className="md:hidden">{formatShortDay(day)}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matrixData.slots.map(({ slot, time }, rIdx) => {
                      const isRecessRow = matrixData.activeDays.every((day) => {
                        const p = matrixData.cellMap.get(`${day}:${slot}`);
                        return !p || p.code === "RECESS";
                      });
                      return (
                        <tr
                          key={slot}
                          className={`border-b last:border-b-0 border-border ${
                            isRecessRow ? "bg-muted/25" : rIdx % 2 === 1 ? "bg-muted/10" : "bg-card"
                          }`}
                        >
                          <td className="sticky left-0 z-10 border-r border-border bg-card/95 backdrop-blur-sm px-3 py-2.5 align-top">
                            <div className="font-mono text-[10px] font-bold text-primary">
                              {isRecessRow ? "BREAK" : `P${slot}`}
                            </div>
                            <div className="mt-0.5 font-mono text-[10px] text-muted-foreground whitespace-nowrap">
                              {time}
                            </div>
                          </td>
                          {matrixData.activeDays.map((day) => {
                            const period = matrixData.cellMap.get(`${day}:${slot}`);
                            if (!period) {
                              return (
                                <td
                                  key={day}
                                  className="border-r last:border-r-0 border-border px-2 py-2.5 text-center text-[11px] text-muted-foreground/50"
                                >
                                  —
                                </td>
                              );
                            }
                            const isRecess = period.code === "RECESS";
                            return (
                              <td
                                key={day}
                                className={`border-r last:border-r-0 border-border px-2 py-2 align-top ${
                                  isRecess
                                    ? "bg-muted/30 text-center"
                                    : period.isLab
                                      ? "bg-primary/8"
                                      : ""
                                }`}
                              >
                                {isRecess ? (
                                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">
                                    Recess
                                  </span>
                                ) : (
                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="font-mono text-[10px] font-bold text-primary truncate">
                                        {period.code}
                                      </span>
                                      {period.isLab && (
                                        <span className="inline-flex items-center gap-0.5 rounded bg-primary/15 px-1 py-0.5 text-[9px] font-bold text-primary shrink-0">
                                          <FlaskConical className="h-2.5 w-2.5" />
                                          LAB
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] font-bold leading-snug text-foreground line-clamp-2">
                                      {period.subject}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground truncate">
                                      {period.faculty}
                                      {period.room ? ` · ${period.room}` : ""}
                                    </p>
                                  </div>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-muted-foreground">
                No timetable periods available.
              </div>
            )
          ) : activeDayPeriods.length > 0 ? (
            <div className="space-y-3">
              {activeDayPeriods.map((period) => {
                const isRecess = period.code === "RECESS";
                return (
                  <div
                    key={`${period.day}-${period.slot}`}
                    className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-all sm:flex-row sm:items-center ${
                      isRecess
                        ? "border-dashed border-border/80 bg-muted/20 opacity-80"
                        : period.isLab
                          ? "border-primary/30 bg-accent/30 hover:border-primary/50"
                          : "border-border bg-background hover:border-border/90"
                    }`}
                  >
                    <div className="flex items-start gap-3.5 sm:items-center">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                          isRecess
                            ? "bg-muted text-muted-foreground"
                            : period.isLab
                              ? "bg-primary text-primary-foreground"
                              : "bg-primary/10 text-primary"
                        }`}
                      >
                        {isRecess ? "R" : period.isLab ? <FlaskConical className="h-4 w-4" /> : `P${period.slot}`}
                      </div>
                      <div>
                        <div className="mb-0.5 flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-primary">{period.code}</span>
                          {period.isLab && (
                            <span className="rounded-sm border border-primary/20 bg-primary/10 px-1.5 py-0.2 text-[10px] font-bold text-primary">
                              Practical Lab Session
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-foreground">{period.subject}</h4>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span>
                            Faculty: <strong className="font-medium text-foreground">{period.faculty}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Venue: <strong className="font-medium text-foreground">{period.room}</strong>
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 border-t border-border/60 pt-2 text-left sm:border-t-0 sm:pt-0 sm:text-right">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1 font-mono text-xs font-bold text-foreground shadow-2xs">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        {period.time}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-muted-foreground">
              No periods scheduled for {formatDay(activeDay)}.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-border bg-muted/20 px-6 py-3 text-xs text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
            <span>Attendance Mandatory (75% Minimum BEU Examination Clearance Rule)</span>
          </div>
          {activeRoutine.effectiveFrom && (
            <span className="font-mono text-[11px]">Effective: {activeRoutine.effectiveFrom}</span>
          )}
        </div>
      </div>
    </div>
  );
};
