"use client";

import React, { useState } from "react";
import { Clock, User, MapPin } from "lucide-react";
import type { DepartmentTimetableSlot } from "@/types/hod";
import { ACADEMIC_SEMESTERS } from "@/types/academic-document";

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"] as const;

interface Props {
  initialTimetable: DepartmentTimetableSlot[];
  departmentName: string;
}

export function HodTimetableConsole({ initialTimetable, departmentName }: Props) {
  const timetable = initialTimetable;
  const [selectedDay, setSelectedDay] = useState<string>("MONDAY");
  const [selectedSemester, setSelectedSemester] = useState<number>(initialTimetable[0]?.semester ?? 1);

  const filteredSlots = timetable.filter(
    (slot) => slot.dayOfWeek === selectedDay && slot.semester === selectedSemester
  );

  return (
    <div className="space-y-6 text-foreground pb-12 bg-background">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-widest text-primary font-bold mb-1 block">
              HOD Departmental Governance
            </span>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              {departmentName} Master Timetable
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Weekly lecture schedules, room allotments, and faculty teaching assignments
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap overflow-x-auto max-w-full bg-muted p-1.5 rounded-xl text-xs font-bold border border-border shadow-inner gap-1">
            {ACADEMIC_SEMESTERS.map((sem) => (
              <button
                key={sem}
                type="button"
                onClick={() => setSelectedSemester(sem)}
                className={`min-h-10 sm:min-h-8 px-3 sm:px-3.5 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer shrink-0 ${
                  selectedSemester === sem
                    ? "bg-primary text-primary-foreground shadow-sm font-extrabold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sem {sem}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Day Selector Pills */}
      <div className="flex overflow-x-auto p-2 bg-card border border-border rounded-2xl gap-2 no-scrollbar shadow-sm">
        {DAYS.map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => setSelectedDay(day)}
            className={`flex-1 min-w-[110px] min-h-11 px-3 sm:px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider rounded-xl transition cursor-pointer ${
              selectedDay === day
                ? "bg-primary text-primary-foreground shadow-sm font-black"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Timetable Slot Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSlots.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-card border border-border rounded-2xl text-muted-foreground text-xs font-medium shadow-sm">
            No lecture slots configured for {selectedDay} in Semester {selectedSemester}.
          </div>
        ) : (
          filteredSlots.map((slot) => (
            <div
              key={slot.id}
              className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4 hover:border-primary/50 transition"
            >
              <div className="flex justify-between items-start">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-primary/10 border border-primary/20 text-primary font-mono text-[10px] font-bold">
                  <Clock className="h-3 w-3" />
                  {slot.timeSlot}
                </span>
                <span className="font-mono text-xs font-bold text-muted-foreground">
                  Room {slot.roomNumber}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider">
                  {slot.subjectCode}
                </span>
                <h4 className="text-sm font-bold text-foreground mt-0.5">{slot.subjectName}</h4>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5 font-medium text-foreground">
                  <User className="h-3.5 w-3.5 text-primary" />
                  {slot.facultyName}
                </span>
                <span className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                  <MapPin className="h-3 w-3" /> Block A
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}