"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Clock,
  X,
  Download,
  UserCheck,
  FlaskConical,
  MapPin,
  Printer,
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

export const TimetableScheduleModal: React.FC<Props> = ({
  isOpen,
  onClose,
  initialTimetableId,
  timetables,
}) => {
  const [selectedTimetableId, setSelectedTimetableId] = useState(initialTimetableId);
  const [selectedDay, setSelectedDay] = useState<TimetableDay | null>(null);

  const activeRoutine = useMemo(
    () => timetables.find(({ id }) => id === selectedTimetableId) || timetables[0],
    [selectedTimetableId, timetables]
  );
  const activeDay = selectedDay && activeRoutine?.periods.some(({ day }) => day === selectedDay)
    ? selectedDay
    : activeRoutine?.periods[0]?.day || "MONDAY";
  const activeDayPeriods = useMemo(
    () => activeRoutine?.periods.filter(({ day }) => day === activeDay) || [],
    [activeRoutine, activeDay]
  );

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
      <div className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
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

        <div className="flex flex-col items-start justify-between gap-3 border-b border-border bg-card p-3 sm:p-4 md:flex-row md:items-center">
          <div className="flex w-full items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none md:w-auto md:pb-0">
            {timetables.map((routine) => {
              const active = routine.id === activeRoutine.id;
              return (
                <button
                  key={routine.id}
                  type="button"
                  onClick={() => selectRoutine(routine)}
                  className={`shrink-0 min-h-10 sm:min-h-8 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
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
        </div>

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
                      : "cursor-not-allowed border-transparent text-muted-foreground/40"
                }`}
              >
                {formatDay(day)}
              </button>
            );
          })}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
          {activeDayPeriods.length > 0 ? (
            activeDayPeriods.map((period) => {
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
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                      isRecess
                        ? "bg-muted text-muted-foreground"
                        : period.isLab
                          ? "bg-primary text-primary-foreground"
                          : "bg-primary/10 text-primary"
                    }`}>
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
                        <span>Faculty: <strong className="font-medium text-foreground">{period.faculty}</strong></span>
                        <span>•</span>
                        <span>Venue: <strong className="font-medium text-foreground">{period.room}</strong></span>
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
            })
          ) : (
            <div className="py-12 text-center text-xs text-muted-foreground">
              No periods scheduled for {formatDay(activeDay)}.
            </div>
          )}
        </div>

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
