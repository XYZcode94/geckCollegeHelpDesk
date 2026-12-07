"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  FileText,
  Flame,
  Image as ImageIcon,
  Medal,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";
import type { HouseColor, SportsSocietyContent, SportsSocietyHouse } from "@/lib/sports-society";

const HOUSE_STYLES: Record<HouseColor, {
  card: string;
  badge: string;
  text: string;
  modal: string;
  dot: string;
}> = {
  red: {
    card: "border-red-300 bg-red-100/70 hover:border-red-400 dark:border-red-900/70 dark:bg-red-950/30 dark:hover:border-red-700",
    badge: "border-red-300 bg-red-200/80 text-red-900 dark:border-red-800 dark:bg-red-950/70 dark:text-red-200",
    text: "text-red-700 dark:text-red-300",
    modal: "border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950",
    dot: "bg-red-500",
  },
  blue: {
    card: "border-blue-300 bg-blue-100/70 hover:border-blue-400 dark:border-blue-900/70 dark:bg-blue-950/30 dark:hover:border-blue-700",
    badge: "border-blue-300 bg-blue-200/80 text-blue-900 dark:border-blue-800 dark:bg-blue-950/70 dark:text-blue-200",
    text: "text-blue-700 dark:text-blue-300",
    modal: "border-blue-300 bg-blue-50 dark:border-blue-800 dark:bg-blue-950",
    dot: "bg-blue-500",
  },
  green: {
    card: "border-emerald-300 bg-emerald-100/70 hover:border-emerald-400 dark:border-emerald-900/70 dark:bg-emerald-950/30 dark:hover:border-emerald-700",
    badge: "border-emerald-300 bg-emerald-200/80 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200",
    text: "text-emerald-700 dark:text-emerald-300",
    modal: "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950",
    dot: "bg-emerald-500",
  },
  yellow: {
    card: "border-amber-300 bg-amber-100/80 hover:border-amber-400 dark:border-amber-900/70 dark:bg-amber-950/30 dark:hover:border-amber-700",
    badge: "border-amber-300 bg-amber-200/80 text-amber-950 dark:border-amber-800 dark:bg-amber-950/70 dark:text-amber-200",
    text: "text-amber-700 dark:text-amber-300",
    modal: "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950",
    dot: "bg-amber-500",
  },
};

function HouseDetails({ house, historyTitle, close }: {
  house: SportsSocietyHouse;
  historyTitle: string;
  close: () => void;
}) {
  const style = HOUSE_STYLES[house.color];
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm"
      onClick={close}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="sports-house-dialog-title"
        className={`relative my-auto max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-3xl border p-5 shadow-2xl sm:p-8 ${style.modal}`}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close house details"
          className="absolute right-3 top-3 sm:right-4 sm:top-4 flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-current/15 bg-background/70 text-foreground transition hover:bg-background cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="space-y-6 pr-7">
          <header className="space-y-2 border-b border-current/15 pb-5">
            <span className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-bold ${style.badge}`}>
              {house.color} House Records
            </span>
            <h2 id="sports-house-dialog-title" className="font-serif text-2xl font-bold sm:text-3xl">{house.name}</h2>
            <p className="text-sm text-muted-foreground">{house.motto}</p>
            <div className="flex flex-wrap gap-2 pt-2">
              {house.rosterPdfUrl && (
                <a
                  href={house.rosterPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background/80 px-3 py-2 text-xs font-bold text-foreground hover:bg-background"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Roster (PDF)
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <Link
                href={house.galleryRedirectUrl}
                onClick={close}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground hover:opacity-90"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Celebration Gallery
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </header>

          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Medal className={`h-4 w-4 ${style.text}`} />
              {historyTitle}
            </h3>
            {house.championshipHistory.length ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {house.championshipHistory.map((record) => (
                  <article key={`${house.id}-${record.year}`} className="rounded-2xl border border-current/15 bg-background/75 p-4">
                    <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
                      <span className="flex items-center gap-1.5 text-sm font-bold">
                        <CalendarDays className={`h-3.5 w-3.5 ${style.text}`} />
                        Session {record.year}
                      </span>
                      <span className={`font-mono text-xs font-bold ${style.text}`}>{record.points} Pts</span>
                    </div>
                    <ul className="space-y-2 pt-3 text-xs text-muted-foreground">
                      {record.titles.map((title) => (
                        <li key={title} className="flex items-start gap-2">
                          <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} />
                          <span>{title}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-current/20 p-4 text-sm text-muted-foreground">
                No championship history has been published for this house yet.
              </p>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}

export default function SportsSocietyClient({ content }: { content: SportsSocietyContent }) {
  const [activeHouse, setActiveHouse] = useState<SportsSocietyHouse | null>(null);

  useEffect(() => {
    if (!activeHouse) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveHouse(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeHouse]);

  return (
    <>
      <main className="mx-auto max-w-7xl space-y-10 px-4 pt-8 sm:px-6 lg:px-8">
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            <h2 className="flex items-center gap-2 font-serif text-sm font-bold sm:text-base">
              <Users className="h-4 w-4 text-primary shrink-0" />
              <span>{content.houseSectionTitle}</span>
            </h2>
            <span className="font-mono text-[11px] text-muted-foreground">{content.houseCountLabel}</span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {content.houses.map((house) => {
              const style = HOUSE_STYLES[house.color];
              return (
                <button
                  key={house.id}
                  type="button"
                  onClick={() => setActiveHouse(house)}
                  aria-haspopup="dialog"
                  className={`flex min-h-44 flex-col justify-between rounded-2xl border p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${style.card}`}
                >
                  <span className="space-y-2">
                    <span className="flex items-center justify-between">
                      <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${style.badge}`}>
                        {house.color} House
                      </span>
                      <Flame className={`h-4 w-4 ${style.text}`} />
                    </span>
                    <span className="block text-sm font-bold text-foreground">{house.name}</span>
                    <span className="block text-[11px] italic text-muted-foreground">&ldquo;{house.motto}&rdquo;</span>
                  </span>
                  <span className="mt-3 flex items-center justify-between border-t border-current/10 pt-3 text-[11px]">
                    <span className="font-medium text-muted-foreground">View Records</span>
                    <ChevronRight className={`h-3.5 w-3.5 ${style.text}`} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <h2 className="flex items-center gap-2 font-serif text-sm font-bold sm:text-base">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span>{content.sportsSectionTitle}</span>
            </h2>
            <span className="font-mono text-[11px] text-muted-foreground">{content.availableSports.length} Disciplines</span>
          </div>
          {content.availableSports.length ? (
            <div className="flex flex-wrap gap-2">
              {content.availableSports.map((sport) => (
                <span key={sport} className="flex items-center gap-1.5 rounded-xl border border-border bg-muted/20 px-3 py-1.5 text-xs font-semibold">
                  <Trophy className="h-3 w-3 text-primary" /> {sport}
                </span>
              ))}
            </div>
          ) : <p className="text-sm text-muted-foreground">No sports disciplines listed.</p>}
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
            <div>
              <h2 className="flex items-center gap-2 font-serif text-sm font-bold sm:text-base">
                <Award className="h-4 w-4 text-primary" />
                {content.varsitySectionTitle}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">{content.varsityDescription}</p>
            </div>
            <span className="hidden text-right font-mono text-[11px] text-muted-foreground sm:inline">{content.varsityRosterLabel}</span>
          </div>
          {content.varsityTeams.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {content.varsityTeams.map((team) => (
                <article key={team.id} className="space-y-2 rounded-xl border border-border bg-muted/15 p-4">
                  <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-2">
                    <h3 className="text-sm font-bold">{team.sport}</h3>
                    <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{content.varsityTeamBadgeLabel}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs text-muted-foreground">
                    <p className="min-w-0 break-words"><span className="block text-[10px] font-bold uppercase text-foreground">Captain</span>{team.captain}</p>
                    <p className="min-w-0 break-words"><span className="block text-[10px] font-bold uppercase text-foreground">Coach / Advisor</span>{team.coach}</p>
                  </div>
                  <p className="pt-2 text-[11px] font-semibold text-primary">★ {team.achievements}</p>
                </article>
              ))}
            </div>
          ) : <p className="text-sm text-muted-foreground">No varsity teams listed.</p>}
        </section>
      </main>
      {activeHouse && (
        <HouseDetails
          house={activeHouse}
          historyTitle={content.historyTitle}
          close={() => setActiveHouse(null)}
        />
      )}
    </>
  );
}
