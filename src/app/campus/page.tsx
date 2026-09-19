import React from "react";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { BackToHome } from "@/components/navigation/BackToHome";
import {
  Building,
  Utensils,
  Users,
  Cpu,
  Music,
  Trophy,
  Code2,
  ArrowRight,
  CheckCircle2,
  Compass
} from "lucide-react";

export const dynamic = "force-dynamic";

interface CampusCardItem {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  bannerImage?: string | null;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  hostel: Building,
  mess: Utensils,
  "eyantra-club": Cpu,
  "music-cultural-club": Music,
  "sports-club": Trophy,
  "coding-club": Code2,
  "codex-club": Code2,
};

export default async function CampusPage() {
  let allFeatures: any[] = [];

  try {
    allFeatures = await prisma.campusFeature.findMany({
      orderBy: { createdAt: "asc" },
    });
  } catch (err) {
    console.error("Database query failed on /campus:", err);
  }

  // 1. Resolve Living & Dining Facilities only
  const facilities: CampusCardItem[] = allFeatures
    .filter((f) => f.category?.toLowerCase() === "facility")
    .map((f) => ({
      slug: f.slug,
      name: f.name,
      category: f.category,
      tagline: f.tagline || "",
      description: f.description,
      bannerImage: f.bannerImage || null,
    }));

  // 2. Resolve Student Clubs & Technical Societies only
  const clubs: CampusCardItem[] = allFeatures
    .filter((f) => f.category?.toLowerCase() !== "facility")
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      category: c.category,
      tagline: c.tagline || "",
      description: c.description,
      bannerImage: c.bannerImage || null,
    }));

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BackToHome currentPage="Campus Life & Societies" />

          <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Compass className="h-3 w-3" />
                  Campus Life &amp; Infrastructure
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-muted border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground font-mono">
                  GEC Kishanganj
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> Residential Campus
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
                Student Facilities, Hostels &amp; Technical Societies
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                Explore dedicated pages for residential hostel blocks, dining services, laboratories, and active student-led engineering societies.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <Building className="h-4 w-4 text-primary shrink-0" />
              <span>33+ Acre Eco-Friendly Campus</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-12">
        {/* Section 1: Physical Campus Facilities */}
        {facilities.length > 0 && (
          <section id="facilities" className="space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <Building className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-foreground">
                    Campus Facilities &amp; Living Infrastructure
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Hostels, student mess facilities, and residential rules
                  </p>
                </div>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground hidden sm:inline">
                {facilities.length} Active Facilities
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {facilities.map((item) => {
                const Icon = iconMap[item.slug] || Building;

                return (
                  <div
                    key={item.slug}
                    id={item.slug}
                    className="group flex flex-col justify-between rounded-2xl border border-border bg-card overflow-hidden shadow-xs hover:border-primary/50 hover:shadow-md transition-all"
                  >
                    <div>
                      {item.bannerImage ? (
                        <div className="relative w-full h-44 bg-muted overflow-hidden border-b border-border">
                          <img
                            src={item.bannerImage}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute top-3 right-3 rounded-md bg-black/60 backdrop-blur-xs px-2.5 py-0.5 text-[11px] font-mono font-medium text-white">
                            {item.category}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between border-b border-border p-5 sm:p-6 pb-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className="rounded-md bg-muted border border-border px-2.5 py-0.5 text-[11px] font-mono font-medium text-muted-foreground">
                            {item.category}
                          </span>
                        </div>
                      )}

                      <div className="p-5 sm:p-6 pt-4 space-y-1.5">
                        <h3 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                          {item.name}
                        </h3>
                        {item.tagline && (
                          <p className="text-xs font-semibold text-primary">{item.tagline}</p>
                        )}
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-1">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 pt-0">
                      <div className="pt-3.5 border-t border-border">
                        <Link
                          href={`/campus/${item.slug}`}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-bold text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground shadow-xs cursor-pointer"
                        >
                          <span>Explore Facility Details</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Section 2: Student Clubs & Societies */}
        {clubs.length > 0 && (
          <section id="clubs" className="space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-foreground">
                    Active Student Clubs &amp; Societies
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Robotics, cultural bodies, sports societies, and coding teams
                  </p>
                </div>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground hidden sm:inline">
                {clubs.length} Student Societies
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {clubs.map((item) => {
                const Icon = iconMap[item.slug] || Users;

                return (
                  <div
                    key={item.slug}
                    id={item.slug}
                    className="group flex flex-col justify-between rounded-2xl border border-border bg-card overflow-hidden shadow-xs hover:border-primary/50 hover:shadow-md transition-all"
                  >
                    <div>
                      {item.bannerImage ? (
                        <div className="relative w-full h-44 bg-muted overflow-hidden border-b border-border">
                          <img
                            src={item.bannerImage}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute top-3 right-3 rounded-md bg-black/60 backdrop-blur-xs px-2.5 py-0.5 text-[11px] font-mono font-medium text-white">
                            {item.category}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between border-b border-border p-5 sm:p-6 pb-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className="rounded-md bg-muted border border-border px-2.5 py-0.5 text-[11px] font-mono font-medium text-muted-foreground">
                            {item.category}
                          </span>
                        </div>
                      )}

                      <div className="p-5 sm:p-6 pt-4 space-y-1.5">
                        <h3 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug capitalize">
                          {item.name}
                        </h3>
                        {item.tagline && (
                          <p className="text-xs font-semibold text-primary">{item.tagline}</p>
                        )}
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-1">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 pt-0">
                      <div className="pt-3.5 border-t border-border">
                        <Link
                          href={`/campus/${item.slug}`}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-bold text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground shadow-xs cursor-pointer"
                        >
                          <span>View Club Activities &amp; Leadership</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}