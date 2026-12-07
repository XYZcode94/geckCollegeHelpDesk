"use client";

import { Search, Sparkles, BookOpenCheck, ShieldAlert, X, Mail, Phone } from "lucide-react";

interface HelpdeskHeroProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const HelpdeskHero = ({ searchQuery, setSearchQuery }: HelpdeskHeroProps) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-10 shadow-xs">
      <div className="relative z-10 max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-md border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>Central Academic &amp; Welfare Registry</span>
        </div>

        <h1 className="mt-4 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
          Student Academic &amp; Welfare Desk
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Unified repository for BEU Bihar-aligned syllabi, past university exam papers (PYQ), mid-semester examinations, academic timetables, and government welfare portals.
        </p>

        <div className="mt-6 flex max-w-xl items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2 shadow-2xs focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all min-h-11">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search subjects, paper codes (e.g. CS301, Data Structures, 2025)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-base sm:text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="inline-flex min-h-9 items-center gap-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer px-2 py-1 rounded-md hover:bg-muted shrink-0"
            >
              <X className="h-3 w-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 border-t border-border/70 pt-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BookOpenCheck className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-muted-foreground font-mono">Curriculum</p>
            <p className="text-xs sm:text-sm font-semibold text-foreground">AICTE / BEU Patna</p>
          </div>
        </div>


        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary border border-primary/20">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-muted-foreground font-mono">
              National Anti-Ragging Portal
            </p>
            <a
              href="https://www.antiragging.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs sm:text-sm font-semibold text-foreground hover:text-primary transition-colors break-all"
            >
              www.antiragging.in
            </a>
          </div>
        </div>

        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary border border-primary/20">
            <Mail className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-muted-foreground font-mono">
              Anti-Ragging Support Email
            </p>
            <a
              href="mailto:helpline@antiragging.in"
              className="text-xs sm:text-sm font-semibold text-foreground hover:text-primary transition-colors break-all"
            >
              helpline@antiragging.in
            </a>
          </div>
        </div>

        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary border border-primary/20">
            <Phone className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-muted-foreground font-mono">
              National Anti-Ragging Helpline (Toll-Free)
            </p>
            <a
              href="tel:18001805522"
              className="text-xs sm:text-sm font-semibold text-foreground hover:text-primary transition-colors"
            >
              1800-180-5522
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};