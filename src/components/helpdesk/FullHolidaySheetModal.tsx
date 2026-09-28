"use client";

import React, { useState, useMemo } from "react";
import {
  Calendar,
  X,
  Search,
  Printer,
  Sparkles,
  Palmtree,
  CheckCircle2,
} from "lucide-react";
import { BEU_HOLIDAYS_2026, BEUHoliday } from "@/data/beuHolidays2026";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const FullHolidaySheetModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "VACATION">("ALL");

  const filtered = useMemo(() => {
    return BEU_HOLIDAYS_2026.filter((item) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.nameHindi.toLowerCase().includes(q) ||
        item.nameEnglish.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.month.toLowerCase().includes(q);

      const matchesFilter =
        selectedFilter === "ALL" || (selectedFilter === "VACATION" && item.isVacation);

      return matchesSearch && matchesFilter;
    });
  }, [search, selectedFilter]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-background/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                  Apna BEU • 2026
                </span>
                <span className="text-[11px] text-muted-foreground hidden sm:inline">
                  Bihar Engineering University Official List
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold font-serif text-foreground mt-0.5">
                List of Holidays 2026
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="p-4 border-b border-border bg-card flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search holiday, festival, or date..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-border bg-background pl-9 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedFilter("ALL")}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedFilter === "ALL"
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              All ({BEU_HOLIDAYS_2026.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("VACATION")}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedFilter === "VACATION"
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <Palmtree className="h-3 w-3" />
              <span>Vacations Only</span>
            </button>
          </div>
        </div>

        {/* Scrollable Holiday List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground text-xs">
              No holidays match your search query.
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                  item.isVacation
                    ? "border-primary/40 bg-accent/30 hover:border-primary/60"
                    : "border-border bg-background hover:bg-muted/30"
                }`}
              >
                <div className="space-y-0.5 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground">
                      {item.nameHindi}
                    </span>
                    {item.isVacation && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.2 rounded-md bg-primary/10 border border-primary/20 text-primary font-mono text-[10px] font-bold">
                        <Palmtree className="h-2.5 w-2.5" /> Vacation
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground font-medium">
                    {item.nameEnglish}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="inline-block px-3 py-1 rounded-lg border border-border bg-card font-mono text-xs font-bold text-foreground shadow-2xs">
                    {item.date}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-border bg-muted/20 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            <span>Official Bihar Engineering University (BEU) Approved</span>
          </div>
          <span className="font-mono text-[11px]">GEC Kishanganj</span>
        </div>
      </div>
    </div>
  );
};