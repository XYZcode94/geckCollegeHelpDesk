"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Trophy,
  Shield,
  Users,
  FileText,
  Image as ImageIcon,
  Medal,
  Calendar,
  ArrowLeft,
  ExternalLink,
  Flame,
  Award,
  ChevronRight,
  Sparkles,
} from "lucide-react";

interface HouseData {
  id: string;
  name: string;
  colorName: "Red" | "Blue" | "Green" | "Yellow";
  motto: string;
  accentClass: string;
  badgeBg: string;
  borderClass: string;
  textClass: string;
  rosterPdfUrl: string;
  galleryRedirectUrl: string;
  championshipHistory: {
    year: string;
    titles: string[];
    points: number;
  }[];
}

const HOUSES: HouseData[] = [
  {
    id: "phoenix-red",
    name: "Red House (Phoenix)",
    colorName: "Red",
    motto: "Rise Through Fire & Valour",
    accentClass: "bg-red-500",
    badgeBg: "bg-red-500/10 text-red-600 border-red-500/20",
    borderClass: "border-red-500/40 hover:border-red-500",
    textClass: "text-red-500",
    rosterPdfUrl: "/documents/sports/roster-red-house.pdf",
    galleryRedirectUrl: "/gallery?category=sports-red-house",
    championshipHistory: [
      { year: "2025", titles: ["Inter-Branch Football Trophy", "Men's 4x100m Relay"], points: 145 },
      { year: "2024", titles: ["Umang Inter-House Cricket Cup"], points: 120 },
      { year: "2023", titles: ["Athletics Track Champions"], points: 110 },
    ],
  },
  {
    id: "ocean-blue",
    name: "Blue House (Titans)",
    colorName: "Blue",
    motto: "Unstoppable as the Tide",
    accentClass: "bg-blue-500",
    badgeBg: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    borderClass: "border-blue-500/40 hover:border-blue-500",
    textClass: "text-blue-500",
    rosterPdfUrl: "/documents/sports/roster-blue-house.pdf",
    galleryRedirectUrl: "/gallery?category=sports-blue-house",
    championshipHistory: [
      { year: "2025", titles: ["Table Tennis Championship"], points: 130 },
      { year: "2024", titles: ["Overall Umang Sports Gala Champions", "Volleyball Shield"], points: 160 },
      { year: "2023", titles: ["Badminton Doubles Gold"], points: 105 },
    ],
  },
  {
    id: "emerald-green",
    name: "Green House (Spartans)",
    colorName: "Green",
    motto: "Strength, Honor & Persistence",
    accentClass: "bg-emerald-500",
    badgeBg: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    borderClass: "border-emerald-500/40 hover:border-emerald-500",
    textClass: "text-emerald-500",
    rosterPdfUrl: "/documents/sports/roster-green-house.pdf",
    galleryRedirectUrl: "/gallery?category=sports-green-house",
    championshipHistory: [
      { year: "2025", titles: ["Chess Inter-Branch Gold", "Shotput Champions"], points: 125 },
      { year: "2024", titles: ["Basketball Invitational Trophy"], points: 115 },
      { year: "2023", titles: ["Football Runners-Up"], points: 95 },
    ],
  },
  {
    id: "solar-yellow",
    name: "Yellow House (Falcons)",
    colorName: "Yellow",
    motto: "Speed, Precision & Glory",
    accentClass: "bg-amber-500",
    badgeBg: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    borderClass: "border-amber-500/40 hover:border-amber-500",
    textClass: "text-amber-500",
    rosterPdfUrl: "/documents/sports/roster-yellow-house.pdf",
    galleryRedirectUrl: "/gallery?category=sports-yellow-house",
    championshipHistory: [
      { year: "2025", titles: ["Badminton Singles Championship"], points: 110 },
      { year: "2024", titles: ["Sprint 100m & 200m Gold"], points: 135 },
      { year: "2023", titles: ["Overall Umang Champions 2023"], points: 150 },
    ],
  },
];

const AVAILABLE_SPORTS = [
  "Cricket", "Football", "Volleyball", "Basketball", "Badminton", "Table Tennis", "Chess", "Athletics (Track & Field)"
];

const VARSITY_TEAMS = [
  { sport: "Football Varsity Team", captain: "Rajesh Ranjan", coach: "Coach S. K. Verma", achievements: "Inter-University Zonal Gold 2024" },
  { sport: "Cricket Varsity XI", captain: "Aman Deep", coach: "Prof. Vikas Kumar", achievements: "State Technical Collegiate Trophy Semi-Finalists" },
  { sport: "Badminton Squad", captain: "Shalini Priya", coach: "Coach Anjali Roy", achievements: "University Doubles Runners-Up" },
  { sport: "Varsity Athletics Team", captain: "Vikram Kumar", coach: "Coach S. K. Verma", achievements: "3 Gold Medals (100m, 400m, Long Jump)" },
];

export default function SportsSocietyPage() {
  const [selectedHouseId, setSelectedHouseId] = useState<string>(HOUSES[0].id);

  const activeHouse = HOUSES.find((h) => h.id === selectedHouseId) || HOUSES[0];

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* Top Header */}
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
          <nav aria-label="Breadcrumbs">
            <ol className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <li>
                <Link href="/campus" className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Campus Hub</span>
                </Link>
              </li>
              <li>•</li>
              <li>
                <Link href="/campus/sports-club" className="hover:text-foreground transition-colors">
                  Sports Society
                </Link>
              </li>
              <li>•</li>
              <li className="font-semibold text-foreground">Four Houses &amp; Varsity Roster</li>
            </ol>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-primary font-bold text-xs mb-1">
                <Trophy className="h-3.5 w-3.5" />
                <span>Athletic Excellence &amp; House Championship</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                GEC Kishanganj Sports Houses &amp; Teams
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 max-w-2xl">
                Official records for the four inter-house squads, victory archives (2023–2025), certified member rosters, and college representation teams.
              </p>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <Award className="h-4 w-4 text-amber-500 shrink-0" />
              <span>Annual Umang Champions Cup</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-10">
        {/* ── Section 1: The 4 House Selectors ── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <h2 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              Select House Roster &amp; History
            </h2>
            <span className="text-[11px] text-muted-foreground font-mono">4 Inter-House Squads</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOUSES.map((h) => {
              const isSelected = h.id === activeHouse.id;
              return (
                <button
                  key={h.id}
                  onClick={() => setSelectedHouseId(h.id)}
                  className={`flex flex-col justify-between p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? `bg-card ${h.borderClass} ring-2 ring-primary/40 shadow-sm`
                      : "bg-card/50 border-border hover:border-border/90 hover:bg-card"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${h.badgeBg}`}>
                        {h.colorName} House
                      </span>
                      <Flame className={`h-4 w-4 ${h.textClass}`} />
                    </div>
                    <h3 className="font-extrabold text-sm text-foreground">{h.name}</h3>
                    <p className="text-[11px] text-muted-foreground italic">&ldquo;{h.motto}&rdquo;</p>
                  </div>
                  <div className="pt-3 border-t border-border/60 mt-3 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-muted-foreground">View Records</span>
                    <ChevronRight className={`h-3.5 w-3.5 ${isSelected ? h.textClass : "text-muted-foreground"}`} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Section 2: Selected House Record Dossier ── */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-4">
            <div className="space-y-1">
              <span className={`px-2.5 py-0.5 rounded-lg text-xs font-bold border ${activeHouse.badgeBg}`}>
                {activeHouse.colorName} House Records
              </span>
              <h3 className="text-xl font-black text-foreground">{activeHouse.name}</h3>
              <p className="text-xs text-muted-foreground">{activeHouse.motto}</p>
            </div>

            {/* Actions: Member PDF & Celebration Gallery Link */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={activeHouse.rosterPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-bold hover:bg-destructive/20 transition cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Roster (PDF)</span>
              </a>

              <Link
                href={activeHouse.galleryRedirectUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 transition cursor-pointer shadow-xs"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>Celebration Gallery</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Past Championship History (2023, 2024, 2025) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Medal className="h-3.5 w-3.5 text-amber-500" />
              Annual Championship History (2023 – 2025)
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {activeHouse.championshipHistory.map((rec) => (
                <div key={rec.year} className="rounded-xl border border-border/80 bg-muted/20 p-4 space-y-2">
                  <div className="flex items-center justify-between border-b border-border/60 pb-1.5">
                    <span className="font-extrabold text-sm text-foreground flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-primary" /> Session {rec.year}
                    </span>
                    <span className="font-mono text-xs font-bold text-primary">{rec.points} Pts</span>
                  </div>
                  <ul className="space-y-1 text-xs text-muted-foreground pt-1">
                    {rec.titles.map((title, idx) => (
                      <li key={idx} className="flex items-center gap-1.5 truncate">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                        <span className="truncate">{title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Section 3: Available Campus Sports Disciplines ── */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Offered Sports Facilities &amp; Equipment
            </h3>
            <span className="text-[11px] text-muted-foreground font-mono">{AVAILABLE_SPORTS.length} Disciplines</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {AVAILABLE_SPORTS.map((sport) => (
              <span
                key={sport}
                className="px-3 py-1.5 rounded-xl border border-border bg-muted/20 text-xs font-semibold text-foreground flex items-center gap-1.5 shadow-2xs"
              >
                <Trophy className="h-3 w-3 text-amber-500" />
                {sport}
              </span>
            ))}
          </div>
        </div>

        {/* ── Section 4: College Representation Teams (Inter-College / University) ── */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Varsity Representation Teams
              </h3>
              <p className="text-xs text-muted-foreground">Official college squads competing at University &amp; All-India inter-collegiate events</p>
            </div>
            <span className="text-[11px] text-muted-foreground font-mono hidden sm:inline">2026–2027 Varsity Roster</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VARSITY_TEAMS.map((team) => (
              <div key={team.sport} className="rounded-xl border border-border bg-muted/15 p-4 space-y-2">
                <div className="flex items-center justify-between border-b border-border/60 pb-2">
                  <h4 className="font-bold text-sm text-foreground">{team.sport}</h4>
                  <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-bold">Varsity XI</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground pt-1">
                  <div>
                    <span className="text-[10px] uppercase font-bold block text-foreground">Captain:</span>
                    {team.captain}
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold block text-foreground">Coach / Advisor:</span>
                    {team.coach}
                  </div>
                </div>
                <div className="pt-2 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold truncate">
                  ★ {team.achievements}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}