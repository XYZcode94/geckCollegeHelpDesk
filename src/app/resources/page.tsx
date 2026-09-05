"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { BackToHome } from "@/components/navigation/BackToHome";
import { 
  BookOpen, Bell, CalendarDays, Users2, FileSpreadsheet, 
  GraduationCap, Clock, Briefcase, HeartHandshake, Stethoscope, 
  Trophy, Award, ArrowRight, Search, CheckCircle2, Layers,
  ExternalLink
} from "lucide-react";

interface ResourceCard {
  id: string;
  title: string;
  category: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
  actionText: string;
  isExternal?: boolean;
  externalUrl?: string;
}

const CATEGORIES = [
  "ALL",
  "Academic Support",
  "Announcements",
  "Schedules",
  "Examinations",
  "Academics",
  "Training",
  "Campus Life",
  "Support",
  "Medical",
  "Accommodation",
];

const studentResources: ResourceCard[] = [
  { 
    id: "library", 
    title: "Central Library Services", 
    category: "Academic Support", 
    description: "Access 85,000+ print volumes, IEEE/ACM digital repositories, reading rooms, and research journals.", 
    icon: BookOpen, 
    badge: "Open 24/7", 
    actionText: "Access Digital Library" 
  },
  { 
    id: "notices", 
    title: "Official Notice Board", 
    category: "Announcements", 
    description: "Real-time updates regarding circulars, registration deadlines, and administrative orders.", 
    icon: Bell, 
    badge: "Updated Daily", 
    actionText: "View All Circulars" 
  },
  { 
    id: "calendar", 
    title: "Academic Calendar 2026-27", 
    category: "Schedules", 
    description: "Comprehensive semester milestones, instructional working days, mid-terms, and official holidays.", 
    icon: CalendarDays, 
    badge: "Official Schedule", 
    actionText: "Open Calendar Details" 
  },
  { 
    id: "exams", 
    title: "Exam Schedule & Seating", 
    category: "Examinations", 
    description: "Find semester exam datesheets, hall ticket downloads, and room allocation matrices.", 
    icon: FileSpreadsheet, 
    badge: "Academic Session", 
    actionText: "Check Datesheets" 
  },
  { 
    id: "curriculum", 
    title: "Syllabus & Curriculum", 
    category: "Academics", 
    description: "Full credit structures, electives catalogs, and course objectives for all engineering branches.", 
    icon: GraduationCap, 
    badge: "AICTE Aligned", 
    actionText: "Browse Syllabi" 
  },
  { 
    id: "timetable", 
    title: "Class & Lab Timetable", 
    category: "Schedules", 
    description: "Weekly lecture schedules, tutorial groups, and practical laboratory batch allotments.", 
    icon: Clock, 
    badge: "Semester I-VIII", 
    actionText: "View Timetable" 
  },
  { 
    id: "career", 
    title: "Career & Placement Cell", 
    category: "Training", 
    description: "Internship postings, campus placement preparation kits, mock interviews, and resume reviews.", 
    icon: Briefcase, 
    badge: "Active Placement Cell", 
    actionText: "Explore Opportunities" 
  },
  { 
    id: "alumni", 
    title: "Alumni Network Portal", 
    category: "Training", 
    description: "Connect with graduates working across public sector units, tech enterprises, and research institutes.", 
    icon: Users2, 
    badge: "Active Network", 
    actionText: "Connect with Alumni" 
  },
  { 
    id: "sports-facilities", 
    title: "Sports & Athletic Facilities", 
    category: "Campus Life", 
    description: "Multi-sport outdoor grounds, badminton courts, gymnasium, and inter-branch championship schedules.", 
    icon: Trophy, 
    badge: "Campus Grounds", 
    actionText: "View Facilities" 
  },
  { 
    id: "counseling", 
    title: "Counseling & Student Wellness", 
    category: "Support", 
    description: "Confidential one-on-one academic mentoring, stress management, and psychological support.", 
    icon: HeartHandshake, 
    badge: "100% Confidential", 
    actionText: "Book a Session" 
  },
  { 
    id: "health", 
    title: "Campus Health Services", 
    category: "Medical", 
    description: "24/7 on-campus dispensary, registered medical officer, first-aid suites, and ambulance dispatch.", 
    icon: Stethoscope, 
    badge: "24/7 Emergency", 
    actionText: "Dispensary Details" 
  },
  { 
    id: "campus/hostel", 
    title: "Residential & Hostel Desk", 
    category: "Accommodation", 
    description: "Hostel wardens, room allotments, curfew guidelines, mess schedules, and residential inquiries.", 
    icon: Award, 
    badge: "Hostel Wing", 
    actionText: "Open Residential Hub",
    isExternal: false
  },
];

export default function ResourcesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const filteredResources = useMemo(() => {
    return studentResources.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === "ALL" || item.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      
      {/* ── 1. Unified Institutional Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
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
                  12 Centralized Desks
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> Verified Information
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
                Student Resources & Academic Portals
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                Access official university datesheets, downloadable guidelines, digital repository services, syllabi, and administrative in-charge contacts.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <BookOpen className="h-4 w-4 text-primary shrink-0" />
              <span>Session <strong>2026–2027</strong> Active</span>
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
              className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-muted-foreground/60"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0 scrollbar-none">
            {CATEGORIES.slice(0, 6).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground border border-transparent"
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
            Showing <strong className="font-semibold text-foreground">{filteredResources.length}</strong> of {studentResources.length} portals
            {selectedCategory !== "ALL" && ` in ${selectedCategory}`}
          </span>
          <span className="font-mono text-[11px] hidden sm:inline">Official GEC Kishanganj Services</span>
        </div>

        {/* 12-Card Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredResources.map((resource) => {
            const IconComponent = resource.icon;
            
            // Route 'notices' straight to the active circular board
            const targetHref = resource.id === "notices"
              ? "/notices"
              : resource.id.startsWith("campus/")
              ? `/${resource.id}`
              : `/resources/${resource.id}`;

            return (
              <div
                key={resource.id}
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
                  <Link
                    href={targetHref}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-bold text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground shadow-xs"
                  >
                    <span>{resource.actionText}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

      </main>
    </div>
  );
}