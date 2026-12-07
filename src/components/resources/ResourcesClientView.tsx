"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import BackToHome from "@/components/navigation/BackToHome";
import {
  BookOpen,
  Bell,
  CalendarDays,
  Users2,
  FileSpreadsheet,
  GraduationCap,
  Clock,
  Briefcase,
  HeartHandshake,
  Stethoscope,
  Trophy,
  Award,
  ArrowRight,
  Search,
  CheckCircle2,
  Layers,
  ExternalLink,
  FolderOpen,
} from "lucide-react";

export interface ResourceCardItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  badge: string;
  actionText: string;
  isExternal?: boolean;
  externalUrl?: string;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  library: BookOpen,
  notices: Bell,
  calendar: CalendarDays,
  exams: FileSpreadsheet,
  curriculum: GraduationCap,
  timetable: Clock,
  career: Briefcase,
  alumni: Users2,
  "sports-facilities": Trophy,
  counseling: HeartHandshake,
  health: Stethoscope,
  hostel: Award,
  "campus/hostel": Award,
};

interface Props {
  initialResources: ResourceCardItem[];
  categories: string[];
}

export function ResourcesClientView({ initialResources, categories }: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const filteredResources = useMemo(() => {
    return initialResources.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === "ALL" ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [initialResources, searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* ── 1. Unified Institutional Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/50 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BackToHome currentPage="Academic Resources" />

          <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Layers className="h-3 w-3" />
                  Student Services Hub
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-muted border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground font-mono">
                  {initialResources.length} Centralized Desks
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-accent border border-primary/30 px-2 py-0.5 text-xs font-bold text-primary">
                  <CheckCircle2 className="h-3 w-3" /> Verified Information
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground font-serif">
                Student Resources &amp; Academic Portals
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                Access official university datesheets, downloadable guidelines, digital repository services, syllabi, and administrative in-charge contacts.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <BookOpen className="h-4 w-4 text-primary shrink-0" />
              <span>Session <strong className="text-foreground">2026–2027</strong> Active</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── 2. Filters & Content Grid ── */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-6">
        {/* Search & Category Filter Toolbar */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search resource, desk, service, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background pl-10 pr-4 py-2 text-base sm:text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted-foreground/60 text-foreground"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0 scrollbar-none">
            {categories.map((cat) => {
              const active = selectedCategory.toUpperCase() === cat.toUpperCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-11 sm:min-h-9 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border border-transparent"
                  }`}
                >
                  {cat === "ALL" ? "All Portals" : cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Metadata */}
        <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
          <span>
            Showing <strong className="font-semibold text-foreground">{filteredResources.length}</strong> of {initialResources.length} portals
            {selectedCategory !== "ALL" && ` in ${selectedCategory}`}
          </span>
          <span className="font-mono text-[11px] hidden sm:inline">Official GEC Kishanganj Services</span>
        </div>

        {/* Dynamic Cards Grid */}
        {filteredResources.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center flex flex-col items-center justify-center gap-3">
            <div className="p-3 rounded-full bg-muted text-muted-foreground">
              <FolderOpen className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-foreground">No Resources Found</h3>
              <p className="text-xs text-muted-foreground max-w-sm">
                No active student resource records match your query or exist in the database.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((resource) => {
              const IconComponent =
                ICON_MAP[resource.slug] || ICON_MAP[resource.id] || BookOpen;

              const isDirectExternal = Boolean(resource.externalUrl);
              const targetHref = isDirectExternal
                ? (resource.externalUrl as string)
                : resource.id === "notices" || resource.slug === "notices"
                ? "/notices"
                : resource.slug.startsWith("campus/")
                ? `/${resource.slug}`
                : `/resources/${resource.slug}`;

              return (
                <div
                  key={resource.id || resource.slug}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs transition-all hover:border-primary/50 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-border pb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <span className="rounded-md bg-muted border border-border px-2.5 py-0.5 text-[11px] font-mono text-muted-foreground">
                        {resource.badge}
                      </span>
                    </div>

                    <div className="mt-4">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                        {resource.category}
                      </span>
                      <h2 className="mt-1 text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                        {resource.title}
                      </h2>
                      <p className="mt-2 text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                        {resource.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-3.5 border-t border-border">
                    {isDirectExternal ? (
                      <a
                        href={targetHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-bold text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground shadow-xs cursor-pointer"
                      >
                        <span>{resource.actionText}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <Link
                        href={targetHref}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-bold text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground shadow-xs cursor-pointer"
                      >
                        <span>{resource.actionText}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default ResourcesClientView;