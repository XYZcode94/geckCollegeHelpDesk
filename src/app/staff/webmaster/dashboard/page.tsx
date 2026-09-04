"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Globe,
  BookOpen,
  Users,
  Building2,
  ArrowRight,
  RefreshCw,
  FileText,
  Sparkles,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

interface WebmasterStats {
  resourceCount: number;
  clubCount: number;
  departmentCount: number;
  noticeCount: number;
}

export default function WebmasterDashboard() {
  const [stats, setStats] = useState<WebmasterStats>({
    resourceCount: 0,
    clubCount: 0,
    departmentCount: 0,
    noticeCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/staff/webmaster/stats");
      if (res.status === 401 || res.status === 403) {
        window.location.href = "/staff/login?from=/staff/webmaster/dashboard";
        return;
      }
      if (!res.ok) {
        console.error(`Stats API error: ${res.status}`);
        return;
      }
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load portal stats:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 sm:space-y-8 pb-20">
      {/* Top Banner */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-xs relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Public Portal & Content Management</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-foreground truncate">
              Webmaster Control Center
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Live configuration console for public academic resources, student clubs, campus living facilities, and departmental showcase pages.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={fetchStats}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${refreshing ? "animate-spin" : ""}`} />
              <span>Sync Feeds</span>
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-primary text-xs font-bold text-primary-foreground hover:opacity-90 transition shadow-xs"
            >
              <span>View Site</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider block truncate">
              Student Resources
            </span>
            <p className="mt-1 text-2xl font-extrabold text-foreground">
              {loading ? "..." : stats.resourceCount}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500 shrink-0">
            <BookOpen className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider block truncate">
              Campus Clubs
            </span>
            <p className="mt-1 text-2xl font-extrabold text-foreground">
              {loading ? "..." : stats.clubCount}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500 shrink-0">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider block truncate">
              Department Portals
            </span>
            <p className="mt-1 text-2xl font-extrabold text-foreground">
              {loading ? "..." : stats.departmentCount}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500 shrink-0">
            <Building2 className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider block truncate">
              Notices & Circulars
            </span>
            <p className="mt-1 text-2xl font-extrabold text-foreground">
              {loading ? "..." : stats.noticeCount}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-500 shrink-0">
            <FileText className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Main CMS Management Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {/* Panel 1: Student Resources */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-5 min-w-0">
          <div className="space-y-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Student Resources CMS</h2>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                Academic Calendar, Syllabus, Timetables, Exam Schedules, Counseling, and Career Services.
              </p>
            </div>
            <ul className="text-xs text-muted-foreground space-y-2 pt-2 border-t border-border/60">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                <span className="truncate">Upload curriculum syllabus PDFs</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                <span className="truncate">Publish exam schedules & seatings</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                <span className="truncate">Maintain alumni & counseling desks</span>
              </li>
            </ul>
          </div>

          <Link
            href="/staff/webmaster/resources"
            className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl border border-border bg-muted/30 hover:bg-muted font-semibold text-xs transition"
          >
            <span>Configure Resources</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>

        {/* Panel 2: Campus Features & Clubs */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-5 min-w-0">
          <div className="space-y-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Clubs & Living Facilities</h2>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                Hostels, Mess daily menus, e-Yantra, codex Club, Sports, and Cultural societies.
              </p>
            </div>
            <ul className="text-xs text-muted-foreground space-y-2 pt-2 border-t border-border/60">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span className="truncate">Update weekly rotating dining plans</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span className="truncate">Manage club leads, events, and photos</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span className="truncate">Hostel fee structures & rulebook PDFs</span>
              </li>
            </ul>
          </div>

          <Link
            href="/staff/webmaster/campus"
            className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl border border-border bg-muted/30 hover:bg-muted font-semibold text-xs transition"
          >
            <span>Configure Clubs & Hostels</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>

        {/* Panel 3: Department Showcase */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-5 min-w-0 md:col-span-2 lg:col-span-1">
          <div className="space-y-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 shrink-0">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Department Showcases</h2>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                Branch profiles for CSE, AIML, ECE, MECH, Civil, and EE showing labs, faculty, and records.
              </p>
            </div>
            <ul className="text-xs text-muted-foreground space-y-2 pt-2 border-t border-border/60">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span className="truncate">HOD messages & official contacts</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span className="truncate">Lab equipment lists & facilities</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span className="truncate">Branch placement records & honors</span>
              </li>
            </ul>
          </div>

          <Link
            href="/staff/webmaster/departments"
            className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl border border-border bg-muted/30 hover:bg-muted font-semibold text-xs transition"
          >
            <span>Manage Branch Profiles</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </div>
  );
}