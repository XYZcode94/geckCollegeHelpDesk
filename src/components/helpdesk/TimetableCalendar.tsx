import { Calendar, Clock, Download, ArrowUpRight } from "lucide-react";

const HOLIDAYS = [
  { name: "Maha Shivratri", date: "Feb 15, 2026", type: "Gazetted" },
  { name: "Holi Break", date: "Mar 03 - 05, 2026", type: "Festival" },
  { name: "Bihar Diwas", date: "Mar 22, 2026", type: "State Holiday" },
  { name: "Eid-ul-Fitr", date: "Mar 21, 2026", type: "Gazetted" },
  { name: "Dr. B.R. Ambedkar Jayanti", date: "Apr 14, 2026", type: "National" },
];

export const TimetableCalendar = () => {
  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-foreground">Semester Class Timetables</h3>
              <p className="text-xs text-muted-foreground">Even Semester 2025–2026 Schedule</p>
            </div>
          </div>
        </div>

        <div className="mt-4 divide-y divide-border/60">
          {[
            { branch: "Computer Science & Engg.", sems: "4th & 6th Sem", updated: "Jan 12, 2026" },
            { branch: "AI & Machine Learning", sems: "4th & 6th Sem", updated: "Jan 12, 2026" },
            { branch: "Electronics & Comm. Engg.", sems: "4th & 6th Sem", updated: "Jan 14, 2026" },
            { branch: "Civil & Mechanical Engg.", sems: "4th, 6th & 8th Sem", updated: "Jan 10, 2026" },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center justify-between py-3">
              <div>
                <p className="text-xs font-semibold text-foreground sm:text-sm">{item.branch}</p>
                <p className="text-[11px] text-muted-foreground">{item.sems} • Updated {item.updated}</p>
              </div>
              <a
                href="#"
                className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground hover:border-primary hover:text-primary"
              >
                <Download className="h-3 w-3" />
                <span>PDF</span>
              </a>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-foreground">Academic Calendar & Holidays</h3>
              <p className="text-xs text-muted-foreground">Approved by BEU Patna & Govt. of Bihar</p>
            </div>
          </div>
          <a
            href="#"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <span>Full Sheet</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>

        <div className="mt-4 divide-y divide-border/60">
          {HOLIDAYS.map((h, idx) => (
            <div key={idx} className="flex items-center justify-between py-3">
              <div>
                <p className="text-xs font-semibold text-foreground sm:text-sm">{h.name}</p>
                <p className="text-[11px] text-muted-foreground">{h.type}</p>
              </div>
              <span className="font-mono text-xs font-medium text-muted-foreground">
                {h.date}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};