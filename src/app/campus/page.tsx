"use client";

import React from "react";
import Link from "next/link";
import { campusFeaturesData } from "@/data/campusData";
import { BackToHome } from "@/components/navigation/BackToHome";
import { 
  Building, 
  Utensils, 
  Sparkles, 
  Users, 
  Cpu, 
  Music, 
  Trophy, 
  Code2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Compass
} from "lucide-react";

export default function CampusPage() {
  const facilitySlugs = ["hostel", "mess"];
  const clubSlugs = ["eyantra-club", "music-cultural-club", "sports-club", "codex-club"];

  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    hostel: Building,
    mess: Utensils,
    "eyantra-club": Cpu,
    "music-cultural-club": Music,
    "sports-club": Trophy,
    "codex-club": Code2,
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      
      {/* ── 1. Unified Institutional Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <BackToHome currentPage="Campus Life & Societies" />

          <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Compass className="h-3 w-3" />
                  Campus Life & Infrastructure
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-muted border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground font-mono">
                  GEC Kishanganj
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> Residential Campus
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
                Student Facilities, Hostels & Technical Societies
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                Explore dedicated pages for residential hostel blocks, dining services, robotics innovation laboratories, and active student-led engineering societies.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <Building className="h-4 w-4 text-primary shrink-0" />
              <span>33+ Acre Eco-Friendly Campus</span>
            </div>
          </div>

        </div>
      </header>

      {/* ── 2. Facilities & Clubs Grid ── */}
      <main className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-12">
        
        {/* Residential & Dining Infrastructure */}
        <section id="facilities" className="space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <Building className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-foreground">
                  Residential & Dining Infrastructure
                </h2>
                <p className="text-xs text-muted-foreground">Hostels, student mess facilities, and residential rules</p>
              </div>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground hidden sm:inline">
              24/7 Monitored Facilities
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {facilitySlugs.map((slug) => {
              const item = campusFeaturesData[slug];
              if (!item) return null;
              const Icon = iconMap[slug] || Building;

              return (
                <div
                  key={slug}
                  id={slug}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs hover:border-primary/50 hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-border pb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-md bg-muted border border-border px-2.5 py-0.5 text-[11px] font-mono font-medium text-muted-foreground">
                        {item.category}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <h3 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs font-semibold text-primary">{item.tagline}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-1">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-3.5 border-t border-border">
                    <Link
                      href={`/campus/${slug}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-bold text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground shadow-xs"
                    >
                      <span>Explore Facility Details</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Active Student Clubs & Societies */}
        <section id="clubs" className="space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-foreground">
                  Active Student Clubs & Societies
                </h2>
                <p className="text-xs text-muted-foreground">Robotics, cultural bodies, sports societies, and coding teams</p>
              </div>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground hidden sm:inline">
              Student-Led Initiatives
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {clubSlugs.map((slug) => {
              const item = campusFeaturesData[slug];
              if (!item) return null;
              const Icon = iconMap[slug] || Users;

              return (
                <div
                  key={slug}
                  id={slug}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs hover:border-primary/50 hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-border pb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-md bg-muted border border-border px-2.5 py-0.5 text-[11px] font-mono font-medium text-muted-foreground">
                        {item.category}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <h3 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs font-semibold text-primary">{item.tagline}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-1">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-3.5 border-t border-border">
                    <Link
                      href={`/campus/${slug}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-bold text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground shadow-xs"
                    >
                      <span>View Club Activities & Leadership</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

      </main>
    </div>
  );
}