import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { campusFeaturesData } from "@/data/campusData";
import GrievanceCard from "@/components/GrievanceCard";
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  Mail,
  Phone,
  UserCheck,
  Compass,
  ChevronRight,
  ShieldCheck,
  Building,
  ArrowUpRight,
  Layers,
} from "lucide-react";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.keys(campusFeaturesData).map((slug) => ({
    slug: slug,
  }));
}

export default async function DedicatedCampusPage({ params }: Props) {
  const { slug } = await params;
  const item = campusFeaturesData[slug.toLowerCase()];

  if (!item) {
    notFound();
  }

  const otherFacilities = Object.values(campusFeaturesData).filter(
    (other) => other.slug !== item.slug
  );

  return (
    <div className="min-h-screen bg-background text-foreground pb-12 transition-colors duration-300">
      
      {/* ── Compact Header Banner ─────────────────────────────────── */}
      <header className="border-b border-border bg-card/60 backdrop-blur-sm py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumbs" className="mb-3">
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
              <li className="flex items-center">
                <ChevronRight className="h-3 w-3 text-muted-foreground/40" />
              </li>
              <li className="text-foreground font-semibold truncate max-w-[200px] sm:max-w-none">
                {item.name}
              </li>
            </ol>
          </nav>

          {/* Main Title & Lead Info */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                  <Layers className="h-3 w-3" />
                  {item.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                  <ShieldCheck className="h-3 w-3" /> Active Facility
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
                {item.name}
              </h1>

              <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
                {item.description}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <a
                href={`mailto:${item.coordinator.email}`}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 transition-all"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Contact Coordinator</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* ── Main Layout: 7 : 5 Balanced Grid ────────────────────────── */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* ── Left Column: Facilities, Specs & Quick Directory (7 cols) ── */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Key Benefits */}
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-card-foreground">
                    Key Facilities & Student Benefits
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Core institutional utilities, amenities, and privileges
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {item.highlights.map((highlight, idx) => (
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

            {/* Operational Specs Grid */}
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <Compass className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-card-foreground">
                    {item.scheduleOrCapacity.heading}
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Timetables, venue capacities, and usage guidelines
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {item.scheduleOrCapacity.items.map((entry, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-border/80 p-3 bg-muted/10"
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

            {/* Other Campus Units Quick Navigation */}
            {otherFacilities.length > 0 && (
              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Building className="h-3.5 w-3.5 text-primary" />
                    Other Campus Groups & Facilities
                  </span>
                  <span className="text-[11px] text-muted-foreground font-mono">
                    {otherFacilities.length} units
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {otherFacilities.slice(0, 6).map((other) => (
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

          {/* ── Right Column: In-Charge Card & Grievance Card (5 cols) ── */}
          <aside className="lg:col-span-5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-border">
            
            {/* 1. Slim Coordinator In-Charge Card */}
            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block">
                      Coordinator / Lead
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold text-foreground truncate">
                      {item.coordinator.name}
                    </h3>
                    <p className="text-[11px] text-primary truncate font-medium">
                      {item.coordinator.role}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  <a
                    href={`mailto:${item.coordinator.email}`}
                    title={item.coordinator.email}
                    className="p-2 rounded-lg border border-border bg-muted/30 text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={`tel:${item.coordinator.phone}`}
                    title={item.coordinator.phone}
                    className="p-2 rounded-lg border border-border bg-muted/30 text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* 2. Grievance Card (Full width within its 5-col space) */}
            <GrievanceCard
              contextTitle={item.name}
              categoryDefault={item.category}
              recipientEmail={item.coordinator.email}
            />

          </aside>

        </div>
      </main>
    </div>
  );
}