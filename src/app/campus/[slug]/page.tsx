import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { campusFeaturesData } from "@/data/campusData";
import GrievanceCard from "@/components/GrievanceCard";
import prisma from "@/lib/prisma";
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  Mail,
  Phone,
  UserCheck,
  Compass,
  ShieldCheck,
  Building,
  ArrowUpRight,
  Layers,
} from "lucide-react";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const staticSlugs = Object.keys(campusFeaturesData).map((slug) => ({ slug }));
  try {
    const dbFeatures = await prisma.campusFeature.findMany({
      select: { slug: true },
    });
    const combined = new Set([
      ...staticSlugs.map((s) => s.slug),
      ...dbFeatures.map((f) => f.slug.toLowerCase()),
    ]);
    return Array.from(combined).map((slug) => ({ slug }));
  } catch {
    return staticSlugs;
  }
}

export default async function DedicatedCampusPage({ params }: Props) {
  const { slug } = await params;
  const normalizedSlug = slug.toLowerCase().trim();

  // 1. Fetch live feature from PostgreSQL Database
  let dbItem: any = null;
  let otherFeatures: Array<{ slug: string; name: string }> = [];

  try {
    const [feature, allDbFeatures] = await Promise.all([
      prisma.campusFeature.findFirst({
        where: {
          slug: { equals: normalizedSlug, mode: "insensitive" },
        },
      }),
      prisma.campusFeature.findMany({
        select: { slug: true, name: true },
      }),
    ]);

    dbItem = feature;
    otherFeatures = allDbFeatures.filter(
      (f) => f.slug.toLowerCase() !== normalizedSlug
    );
  } catch (err) {
    console.error("Failed to query campus feature from DB, falling back:", err);
  }

  // 2. Resolve Static Fallback if DB record missing
  const staticItem = campusFeaturesData[normalizedSlug];

  if (!dbItem && !staticItem) {
    notFound();
  }

  // 3. Normalize Data (Database priority -> Static fallback)
  const name = dbItem?.name || staticItem?.name || "Campus Unit";
  const category = dbItem?.category || staticItem?.category || "Facility";
  const tagline = dbItem?.tagline || staticItem?.tagline || "";
  const description = dbItem?.description || staticItem?.description || "";
  const highlights: string[] =
    dbItem?.highlights && dbItem.highlights.length > 0
      ? dbItem.highlights
      : staticItem?.highlights || [];

  // Parse Schedule/Capacity JSON or fallback
  const scheduleOrCapacity = (dbItem?.scheduleData as {
    heading: string;
    items: Array<{ label: string; value: string }>;
  }) ||
    staticItem?.scheduleOrCapacity || {
      heading: "Capacity & Operating Timings",
      items: [],
    };

  // Parse Coordinator JSON or fallback
  const coordinator = (dbItem?.coordinator as {
    name: string;
    role: string;
    email: string;
    phone: string;
  }) ||
    staticItem?.coordinator || {
      name: "Faculty Coordinator",
      role: "In-Charge",
      email: "campus@geckishanganj.ac.in",
      phone: "+91 1800-001-9911",
    };

  // Fallback for related facilities list
  if (otherFeatures.length === 0) {
    otherFeatures = Object.values(campusFeaturesData)
      .filter((item) => item.slug !== normalizedSlug)
      .map((item) => ({ slug: item.slug, name: item.name }));
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* ── 1. Unified Institutional Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumbs" className="mb-4">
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
              <li className="font-semibold text-foreground truncate max-w-[220px] sm:max-w-none">
                {name}
              </li>
            </ol>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Layers className="h-3 w-3" />
                  {category}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-3 w-3" /> Active Campus Unit
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  Session 2026–2027
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
                {name}
              </h1>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                {description}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto">
              {coordinator.email && (
                <a
                  href={`mailto:${coordinator.email}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 transition-all cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Contact Coordinator</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── 2. Main Content Grid (7 : 5 Layout) ── */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Benefits & Schedules (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Key Facilities & Highlights */}
            {highlights.length > 0 && (
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-border">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-card-foreground">
                      Key Facilities &amp; Student Amenities
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      Core services, privileges, and infrastructure details
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {highlights.map((highlight, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-border/80 bg-muted/20 p-3 text-xs text-foreground"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{highlight}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Operational Schedules / Capacity Specifications */}
            {scheduleOrCapacity.items && scheduleOrCapacity.items.length > 0 && (
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-border">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-card-foreground">
                      {scheduleOrCapacity.heading}
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      Operating timetables, venue capacities, and usage guidelines
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {scheduleOrCapacity.items.map((entry, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-border/80 p-3 bg-muted/20"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                        {entry.label}
                      </span>
                      <div className="mt-1 text-xs sm:text-sm font-bold text-foreground">
                        {entry.value}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Other Campus Units Quick Navigation */}
            {otherFeatures.length > 0 && (
              <section className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Building className="h-3.5 w-3.5 text-primary" />
                    Other Campus Facilities &amp; Societies
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {otherFeatures.length} units
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {otherFeatures.slice(0, 6).map((other) => (
                    <Link
                      key={other.slug}
                      href={`/campus/${other.slug}`}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-muted-foreground bg-muted/20 hover:bg-muted/60 hover:text-foreground transition-colors"
                    >
                      <span className="truncate">{other.name}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Sticky Coordinator Desk & Grievance Card (5 cols) */}
          <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-24 h-fit">
            {/* Coordinator In-Charge Card */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block">
                      Faculty / Student In-Charge
                    </span>
                    <h3 className="text-sm font-bold text-foreground truncate">
                      {coordinator.name}
                    </h3>
                    <p className="text-[11px] text-primary truncate font-medium">
                      {coordinator.role}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  {coordinator.email && (
                    <a
                      href={`mailto:${coordinator.email}`}
                      title={coordinator.email}
                      className="p-2 rounded-lg border border-border bg-muted/30 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                    >
                      <Mail className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {coordinator.phone && (
                    <a
                      href={`tel:${coordinator.phone}`}
                      title={coordinator.phone}
                      className="p-2 rounded-lg border border-border bg-muted/30 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                    >
                      <Phone className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Official Facility Grievance & Service Request Desk */}
            <GrievanceCard
              contextTitle={name}
              categoryDefault={category}
              recipientEmail={coordinator.email}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}