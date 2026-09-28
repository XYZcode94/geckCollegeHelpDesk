"use client";

import React, { useState, useMemo } from "react";
import {
  Clock,
  X,
  Download,
  Calendar,
  Building,
  UserCheck,
  FlaskConical,
  BookOpen,
  MapPin,
  Sparkles,
  ChevronRight,
  Printer,
} from "lucide-react";
import { TIMETABLE_REGISTRY, BranchTimetable } from "@/data/timetableData";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialBranch?: string;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

export const TimetableScheduleModal: React.FC<Props> = ({
  isOpen,
  onClose,
  initialBranch = "CSE",
}) => {
  const [selectedBranchCode, setSelectedBranchCode] = useState<string>(initialBranch);
  const [selectedDay, setSelectedDay] = useState<typeof DAYS[number]>("Monday");

  const activeRoutine = useMemo(() => {
    return (
      TIMETABLE_REGISTRY.find((b) => b.branchCode === selectedBranchCode) ||
      TIMETABLE_REGISTRY[0]
    );
  }, [selectedBranchCode]);

  const activeDaySchedule = useMemo(() => {
    return (
      activeRoutine.schedule.find((d) => d.day === selectedDay) ||
      activeRoutine.schedule[0]
    );
  }, [activeRoutine, selectedDay]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-background/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
        {/* Header Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                  {activeRoutine.session}
                </span>
                <span className="text-[11px] text-muted-foreground hidden sm:inline font-mono">
                  Semester {activeRoutine.semester} Routine
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold font-serif text-foreground mt-0.5">
                {activeRoutine.branchName} Timetable
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <a
              href={activeRoutine.pdfUrl}
              download
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-all shadow-2xs"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Branch Switcher & Meta Ribbon */}
        <div className="p-4 border-b border-border bg-card flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto scrollbar-none pb-1 md:pb-0">
            {TIMETABLE_REGISTRY.map((b) => {
              const active = b.branchCode === selectedBranchCode;
              return (
                <button
                  key={b.branchCode}
                  type="button"
                  onClick={() => setSelectedBranchCode(b.branchCode)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    active
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground border border-transparent"
                  }`}
                >
                  {b.branchCode}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-primary" /> {activeRoutine.roomNo}
            </span>
            <span className="flex items-center gap-1">
              <UserCheck className="h-3.5 w-3.5 text-primary" /> Coord: {activeRoutine.classCoordinator}
            </span>
          </div>
        </div>

        {/* Day Selector Tabs */}
        <div className="px-6 pt-3 pb-0 bg-muted/20 border-b border-border flex items-center gap-2 overflow-x-auto scrollbar-none">
          {DAYS.map((day) => {
            const active = selectedDay === day;
            const hasSchedule = activeRoutine.schedule.some((d) => d.day === day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                disabled={!hasSchedule}
                className={`pb-2.5 px-3 border-b-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? "border-primary text-primary font-black"
                    : hasSchedule
                    ? "border-transparent text-muted-foreground hover:text-foreground"
                    : "border-transparent text-muted-foreground/40 cursor-not-allowed"
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* Periods List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {activeDaySchedule ? (
            activeDaySchedule.periods.map((period, idx) => {
              const isRecess = period.code === "RECESS";

              return (
                <div
                  key={idx}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border transition-all gap-3 ${
                    isRecess
                      ? "bg-muted/20 border-dashed border-border/80 opacity-80"
                      : period.isLab
                      ? "bg-accent/30 border-primary/30 hover:border-primary/50"
                      : "bg-background border-border hover:border-border/90"
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div
                      className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 font-mono text-xs font-bold ${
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
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono text-[11px] font-bold text-primary">
                          {period.code}
                        </span>
                        {period.isLab && (
                          <span className="px-1.5 py-0.2 rounded-sm bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold">
                            Practical Lab Session
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-foreground">
                        {period.subject}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mt-1">
                        <span>Faculty: <strong className="text-foreground font-medium">{period.faculty}</strong></span>
                        <span>•</span>
                        <span>Venue: <strong className="text-foreground font-medium">{period.room}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="text-left sm:text-right shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/60">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-card border border-border font-mono text-xs font-bold text-foreground shadow-2xs">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      {period.time}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-12 text-center text-muted-foreground text-xs">
              No periods scheduled for {selectedDay}.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-border bg-muted/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
            <span>Attendance Mandatory (75% Minimum BEU Examination Clearance Rule)</span>
          </div>
          <span className="font-mono text-[11px]">Effective: {activeRoutine.effectiveFrom}</span>
        </div>
      </div>
    </div>
  );
};