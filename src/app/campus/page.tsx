import React from "react";
import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/prisma";
import BackToHome from "@/components/navigation/BackToHome";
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
  Compass,
} from "lucide-react";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  path: "/campus",
  title: "Campus Life, Hostels & Student Societies",
  description:
    "Explore residential hostels, dining services, sports grounds, and student-led robotics and technical societies at GEC Kishanganj.",
});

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

const DEFAULT_FACILITIES: CampusCardItem[] = [
  {
    slug: "hostel",
    name: "Residential Hostel Blocks",
    category: "facility",
    tagline: "Separate High-Security Hostels for Boys & Girls",
    description:
      "Fully furnished accommodation with 24/7 power backup, high-speed Wi-Fi, RO purified drinking water, warden surveillance, and active recreational lounges.",
    bannerImage: "/campus/hero.jpg",
  },
  {
    slug: "mess",
    name: "Central Student Mess & Cafeteria",
    category: "facility",
    tagline: "Hygienic Multi-Cuisine Meal Facility",
    description:
      "Student-managed cooperative mess providing balanced, nutritious meals under regular administrative food safety audits and modern stainless-steel dining spaces.",
    bannerImage: "/campus/library.jpg",
  },
];

const DEFAULT_CLUBS: CampusCardItem[] = [
  {
    slug: "eyantra-club",
    name: "e-Yantra Robotics & Embedded Systems Club",
    category: "Technical Society",
    tagline: "IIT Bombay Affiliated Robotics Initiative",
    description:
      "Hands-on platform for microcontrollers, drone engineering, sensor integration, and representing GECK at national robotics competitions.",
    bannerImage: null,
  },
  {
    slug: "codex-club",
    name: "CodeX Programming & Algorithmic Society",
    category: "Technical Society",
    tagline: "Competitive Coding & Open Source Development",
    description:
      "Peer-driven technical club dedicated to Data Structures, Web3/AI development, hackathons, and preparing students for tech interviews.",
    bannerImage: null,
  },
  {
    slug: "sports-club",
    name: "Athletics & Sports Committee",
    category: "Athletics",
    tagline: "Inter-College Tournaments & Outdoor Grounds",
    description:
      "Full-sized cricket oval, football ground, volleyball courts, badminton arenas, and indoor table tennis hubs fostering physical wellness.",
    bannerImage: null,
  },
  {
    slug: "music-cultural-club",
    name: "Tarang Cultural & Fine Arts Society",
    category: "Cultural Society",
    tagline: "Music, Theatrics & Annual Youth Festivals",
    description:
      "Vibrant creative collective celebrating arts, drama, classical and contemporary music, and organizing the annual campus cultural festival.",
    bannerImage: null,
  },
];

export default async function CampusPage() {
  let allFeatures: any[] = [];

  try {
    allFeatures = await prisma.campusFeature.findMany({
      orderBy: { createdAt: "asc" },
    });
  } catch (err) {
    console.error("Database query failed on /campus:", err);
  }

  // 1. Resolve Living & Dining Facilities
  let facilities: CampusCardItem[] = allFeatures
    .filter((f) => f.category?.toLowerCase() === "facility")
    .map((f) => ({
      slug: f.slug,
      name: f.name,
      category: f.category,
      tagline: f.tagline || "",
      description: f.description,
      bannerImage: f.bannerImage || null,
    }));

  // 2. Resolve Student Clubs & Technical Societies
  let clubs: CampusCardItem[] = allFeatures
    .filter((f) => f.category?.toLowerCase() !== "facility")
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      category: c.category,
      tagline: c.tagline || "",
      description: c.description,
      bannerImage: c.bannerImage || null,
    }));

  if (facilities.length === 0) facilities = DEFAULT_FACILITIES;
  if (clubs.length === 0) clubs = DEFAULT_CLUBS;

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      <header className="border-b border-border bg-gradient-to-b from-muted/50 via-background to-background pt-6 pb-10 sm:pb-12">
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
                <span className="inline-flex items-center gap-1 rounded-md bg-accent border border-primary/30 px-2 py-0.5 text-xs font-bold text-primary">
                  <CheckCircle2 className="h-3 w-3" /> Residential Campus
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground font-serif">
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
                  <h2 className="text-base sm:text-lg font-bold text-foreground font-serif">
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
                        <div className="relative w-full h-48 bg-muted overflow-hidden border-b border-border">
                          <Image
                            src={item.bannerImage}
                            alt={item.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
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
                          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-bold text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground shadow-xs cursor-pointer"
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
                  <h2 className="text-base sm:text-lg font-bold text-foreground font-serif">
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
                        <div className="relative w-full h-48 bg-muted overflow-hidden border-b border-border">
                          <Image
                            src={item.bannerImage}
                            alt={item.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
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
                          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-bold text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground shadow-xs cursor-pointer"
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