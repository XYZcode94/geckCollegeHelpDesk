"use client";

import { Search, Sparkles, BookOpenCheck, ShieldAlert } from "lucide-react";

interface HelpdeskHeroProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const HelpdeskHero = ({ searchQuery, setSearchQuery }: HelpdeskHeroProps) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-10">
      <div className="relative z-10 max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Central Academic & Welfare Registry</span>
        </div>
        
        <h1 className="mt-4 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
          Student Academic & Welfare Desk
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Unified repository for BEU Bihar-aligned syllabi, past university exam papers (PYQ), mid-semester examinations, academic timetables, and government welfare portals.
        </p>

        <div className="mt-6 flex max-w-xl items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5 shadow-xs focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search subjects, paper codes (e.g. CS101, Data Structures, 2024)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden"
          />
          {searchQuery && (
            <button 
              type="button"
              onClick={() => setSearchQuery("")} 
              className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 border-t border-border/60 pt-6 sm:grid-cols-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BookOpenCheck className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Curriculum</p>
            <p className="text-sm font-semibold text-foreground">AICTE / BEU Patna</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Anti-Ragging Help</p>
            <p className="text-sm font-semibold text-foreground">1800-180-5522</p>
          </div>
        </div>
      </div>
    </div>
  );
};