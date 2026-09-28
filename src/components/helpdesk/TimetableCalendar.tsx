"use client";

import { useState } from "react";
import { Calendar, Clock, Download, ArrowUpRight } from "lucide-react";
import { FullHolidaySheetModal } from "./FullHolidaySheetModal";
import { TimetableScheduleModal } from "./TimetableScheduleModal";

const HOLIDAYS = [
  { name: "बसंत पंचमी / सरस्वती पूजा", date: "23 January 2026", type: "Gazetted" },
  { name: "होलिकादहन / होली", date: "2 - 4 March 2026", type: "Vacation" },
  { name: "बिहार दिवस", date: "22 March 2026", type: "State Day" },
  { name: "ईद-उल-फितर (ईद)", date: "21 March 2026", type: "Gazetted" },
  { name: "डॉ० भीम राव आंबेडकर जयंती", date: "14 April 2026", type: "National" },
];

export const TimetableCalendar = () => {
  const [isHolidayModalOpen, setIsHolidayModalOpen] = useState(false);
  const [isTimetableModalOpen, setIsTimetableModalOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState("CSE");

  const openTimetable = (branch: string) => {
    setSelectedBranch(branch);
    setIsTimetableModalOpen(true);
  };

  return (
    <>
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Class Timetables Card */}
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-foreground">
                  Semester Class Timetables
                </h3>
                <p className="text-xs text-muted-foreground">Academic Session 2026–2027 Schedule</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openTimetable("CSE")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              <span>View Routine</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-4 divide-y divide-border/60">
            {[
              { code: "CSE", branch: "Computer Science & Engg.", sems: "3rd & 5th Sem", updated: "Aug 2026" },
              { code: "AIML", branch: "AI & Machine Learning", sems: "3rd & 5th Sem", updated: "Aug 2026" },
              { code: "ECE", branch: "Electronics & Comm. Engg.", sems: "3rd & 5th Sem", updated: "Aug 2026" },
              { code: "CIVIL", branch: "Civil & Mechanical Engg.", sems: "3rd, 5th & 7th Sem", updated: "Aug 2026" },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-3">
                <div>
                  <button
                    type="button"
                    onClick={() => openTimetable(item.code)}
                    className="text-xs font-semibold text-foreground sm:text-sm hover:text-primary transition-colors text-left cursor-pointer"
                  >
                    {item.branch}
                  </button>
                  <p className="text-[11px] text-muted-foreground">{item.sems} • Updated {item.updated}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openTimetable(item.code)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-bold text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground transition-all shadow-2xs cursor-pointer"
                >
                  <span>Routine</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Academic Calendar & Holidays Card */}
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-primary border border-primary/20">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-foreground">Academic Calendar &amp; Holidays</h3>
                <p className="text-xs text-muted-foreground">Official Apna BEU 2026 Gazetted List</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsHolidayModalOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              <span>Full Sheet</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-4 divide-y divide-border/60">
            {HOLIDAYS.map((h, idx) => (
              <div key={idx} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-xs font-semibold text-foreground sm:text-sm">{h.name}</p>
                  <span className="inline-block mt-0.5 rounded-sm bg-muted px-1.5 py-0.2 font-mono text-[10px] text-muted-foreground">
                    {h.type}
                  </span>
                </div>
                <span className="font-mono text-xs font-medium text-muted-foreground">
                  {h.date}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Holiday Sheet Modal */}
      <FullHolidaySheetModal
        isOpen={isHolidayModalOpen}
        onClose={() => setIsHolidayModalOpen(false)}
      />

      {/* Class Routine Timetable Modal */}
      <TimetableScheduleModal
        isOpen={isTimetableModalOpen}
        onClose={() => setIsTimetableModalOpen(false)}
        initialBranch={selectedBranch}
      />
    </>
  );
};