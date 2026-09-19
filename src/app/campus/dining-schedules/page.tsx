"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Utensils,
  Clock,
  Calendar,
  Coffee,
  Sun,
  Sunset,
  Moon,
  AlertCircle,
  Building,
  ArrowLeft,
  Loader2,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

interface MessMenuItem {
  id: string;
  hostelCode: string;
  dayOfWeek: string;
  breakfast: string;
  lunch: string;
  snacks?: string | null;
  dinner: string;
  specialNote?: string | null;
}

interface HostelInfo {
  code: string;
  name: string;
  gender: "MALE" | "FEMALE";
}

const DAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

const MEAL_TIMINGS = {
  breakfast: "08:30 AM – 10:30 AM",
  lunch: "01:30 PM – 03:00 PM",
  snacks: "05:00 PM – 06:15 PM",
  dinner: "08:45 PM – 10:10 PM",
};

export default function MessSchedulePage() {
  const [menus, setMenus] = useState<MessMenuItem[]>([]);
  const [hostels, setHostels] = useState<HostelInfo[]>([]);
  const [selectedHostel, setSelectedHostel] = useState<string>("BH-1");
  const [selectedDay, setSelectedDay] = useState<string>("MONDAY");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Select today's day of week on initial mount
    const todayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday...
    const dayMap = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
    setSelectedDay(dayMap[todayIndex]);

    async function loadData() {
      try {
        const res = await fetch("/api/campus/mess");
        const json = await res.json();
        if (json.success) {
          setMenus(json.menus || []);
          setHostels(json.hostels || []);
          if (json.availableCodes?.length > 0) {
            setSelectedHostel(json.availableCodes[0]);
          }
        }
      } catch (err) {
        console.error("Failed to load mess data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Find the active schedule for the chosen Hostel & Day
  const activeMenu = useMemo(() => {
    return menus.find(
      (m) =>
        (m.hostelCode === selectedHostel || m.hostelCode === "ALL") &&
        m.dayOfWeek.toUpperCase() === selectedDay.toUpperCase()
    );
  }, [menus, selectedHostel, selectedDay]);

  const activeHostelInfo = useMemo(() => {
    return hostels.find((h) => h.code === selectedHostel);
  }, [hostels, selectedHostel]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
        <span className="text-sm font-medium">Loading dining timetables...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
          <nav aria-label="Breadcrumbs">
            <ol className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <li>
                <Link
                  href="/campus"
                  className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Campus Hub</span>
                </Link>
              </li>
              <li>•</li>
              <li className="font-semibold text-foreground">Dining &amp; Mess Schedules</li>
            </ol>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-primary font-bold text-xs mb-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Central Catering &amp; Food Quality</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Dining Hall Schedules &amp; Menus
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 max-w-2xl">
                Weekly rotating four-course dietary timetables across boys and girls dining wings.
              </p>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
              <span>FSSAI Quality Certified</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ── Left Sidebar: Dining Halls (Hostels) ── */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3">
              <h2 className="text-xs font-extrabold tracking-wider uppercase text-muted-foreground">
                Select Dining Hall
              </h2>

              <div className="space-y-1.5">
                {hostels.map((h) => {
                  const isSelected = h.code === selectedHostel;
                  return (
                    <button
                      key={h.code}
                      onClick={() => setSelectedHostel(h.code)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-primary/10 border-primary text-foreground font-bold shadow-xs"
                          : "bg-background border-border/70 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black">{h.code}</span>
                          <span className="text-xs truncate">{h.name} Dining</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground block mt-0.5">
                          {h.gender === "MALE" ? "Boys Resident Wing" : "Girls Resident Wing"}
                        </span>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          isSelected ? "text-primary translate-x-0.5" : "text-muted-foreground/60"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Operating Timetable Card */}
              <div className="pt-3 border-t border-border/80 space-y-2">
                <span className="text-[11px] font-bold text-foreground flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-primary" /> Daily Service Hours
                </span>
                <div className="space-y-1 text-[11px] text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Breakfast:</span>
                    <strong className="text-foreground">{MEAL_TIMINGS.breakfast}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Lunch:</span>
                    <strong className="text-foreground">{MEAL_TIMINGS.lunch}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Evening Tea:</span>
                    <strong className="text-foreground">{MEAL_TIMINGS.snacks}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Dinner:</span>
                    <strong className="text-foreground">{MEAL_TIMINGS.dinner}</strong>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* ── Right Section: Day Selector + Meal Breakdown ── */}
          <section className="lg:col-span-8 space-y-6">
            {/* Day Switcher Carousel */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {DAYS.map((day) => {
                const isSelected = day === selectedDay;
                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary shadow-xs"
                        : "bg-card border-border hover:bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Selected Meal Panel */}
            {activeMenu ? (
              <div className="space-y-4">
                {/* Active Header Banner */}
                <div className="flex items-center justify-between p-4 rounded-2xl border border-border bg-card shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-primary/10 text-primary">
                      <Calendar className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-foreground">
                        {selectedDay} Meal Plan
                      </h3>
                      <p className="text-[11px] text-muted-foreground">
                        {activeHostelInfo?.name || selectedHostel} Central Mess
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold">
                    Active Roster
                  </span>
                </div>

                {/* 4 Course Meal Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Breakfast */}
                  <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-border/80 pb-2.5">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                            <Coffee className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-extrabold text-foreground">Breakfast</span>
                        </div>
                        <span className="text-[10px] font-mono font-medium text-muted-foreground">
                          {MEAL_TIMINGS.breakfast}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-foreground leading-relaxed break-words font-medium">
                        {activeMenu.breakfast}
                      </p>
                    </div>
                  </div>

                  {/* Lunch */}
                  <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-border/80 pb-2.5">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600">
                            <Sun className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-extrabold text-foreground">Lunch</span>
                        </div>
                        <span className="text-[10px] font-mono font-medium text-muted-foreground">
                          {MEAL_TIMINGS.lunch}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-foreground leading-relaxed break-words font-medium">
                        {activeMenu.lunch}
                      </p>
                    </div>
                  </div>

                  {/* Evening Snacks */}
                  <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-border/80 pb-2.5">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600">
                            <Sunset className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-extrabold text-foreground">Snacks &amp; Tea</span>
                        </div>
                        <span className="text-[10px] font-mono font-medium text-muted-foreground">
                          {MEAL_TIMINGS.snacks}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-foreground leading-relaxed break-words font-medium">
                        {activeMenu.snacks || "Tea with fresh seasonal baked snacks."}
                      </p>
                    </div>
                  </div>

                  {/* Dinner */}
                  <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-border/80 pb-2.5">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600">
                            <Moon className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-extrabold text-foreground">Dinner</span>
                        </div>
                        <span className="text-[10px] font-mono font-medium text-muted-foreground">
                          {MEAL_TIMINGS.dinner}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-foreground leading-relaxed break-words font-medium">
                        {activeMenu.dinner}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Dietary Advisory / Feast Note */}
                {activeMenu.specialNote && (
                  <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-muted/40 border border-border/80 text-xs text-muted-foreground">
                    <AlertCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground block mb-0.5">Special Dietary Advisory:</strong>
                      <span>{activeMenu.specialNote}</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-12 text-center rounded-2xl border border-dashed border-border bg-card space-y-2">
                <Utensils className="h-8 w-8 text-muted-foreground mx-auto" />
                <h4 className="text-sm font-bold text-foreground">No Menu Configured for this Day</h4>
                <p className="text-xs text-muted-foreground">
                  The mess committee has not finalized meal entries for {selectedDay} in {selectedHostel}.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}