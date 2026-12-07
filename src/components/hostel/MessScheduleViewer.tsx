"use client";

import React, { useState } from "react";
import { Utensils, Clock, AlertCircle } from "lucide-react";
import type { MessMenuDay } from "@/types/hostel";

const DAYS_ORDER = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const;

interface Props {
  menus: MessMenuDay[];
  hostelCodes: string[];
}

export function MessScheduleViewer({ menus, hostelCodes }: Props) {
  const [selectedHostel, setSelectedHostel] = useState<string>(hostelCodes[0] || "BH-1");
  const [selectedDay, setSelectedDay] = useState<string>("MONDAY");

  const hostelMenus = menus.filter(
    (m) => m.hostelCode.toUpperCase() === selectedHostel.toUpperCase()
  );

  const activeMenuDay = hostelMenus.find((m) => m.dayOfWeek === selectedDay);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
      {/* Header & Hostel Block Switcher */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-600 shrink-0">
            <Utensils className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-slate-900">Weekly Mess Timetable</h3>
            <p className="text-xs text-slate-500">Dietary roster, daily provisions & special meal notes</p>
          </div>
        </div>

        {hostelCodes.length > 1 && (
          <div className="flex overflow-x-auto max-w-full bg-slate-200/70 p-1 rounded-xl text-xs font-bold gap-1 no-scrollbar">
            {hostelCodes.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setSelectedHostel(code)}
                className={`min-h-10 sm:min-h-0 px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0 ${
                  selectedHostel === code
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Day Selector Pills */}
      <div className="flex overflow-x-auto p-2 border-b border-slate-100 bg-white gap-1.5 no-scrollbar">
        {DAYS_ORDER.map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => setSelectedDay(day)}
            className={`min-h-10 sm:min-h-0 px-3.5 py-2 text-xs font-extrabold tracking-wider uppercase rounded-xl transition cursor-pointer shrink-0 ${
              selectedDay === day
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {day.slice(0, 3)}
          </button>
        ))}
      </div>

      {/* Meal Breakdown Card */}
      <div className="p-6">
        {activeMenuDay ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1.5">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  <span>Breakfast (07:30 - 09:30)</span>
                </div>
                <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                  {activeMenuDay.breakfast}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1.5">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  <span>Lunch (12:30 - 14:30)</span>
                </div>
                <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                  {activeMenuDay.lunch}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1.5">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  <span>Evening Snacks (17:00 - 18:00)</span>
                </div>
                <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                  {activeMenuDay.snacks || "Tea & Biscuits"}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1.5">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  <span>Dinner (20:00 - 22:00)</span>
                </div>
                <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                  {activeMenuDay.dinner}
                </p>
              </div>
            </div>

            {activeMenuDay.specialNote && (
              <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  <strong>Dietary Note:</strong> {activeMenuDay.specialNote}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 text-center text-slate-400 text-xs">
            No specific mess menu uploaded for {selectedHostel} on {selectedDay}.
          </div>
        )}
      </div>
    </div>
  );
}