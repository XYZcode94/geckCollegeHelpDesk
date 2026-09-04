"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  Users,
  Building2,
  FileText,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Activity,
  Layers,
} from "lucide-react";

interface WebmasterStats {
  resourceCount: number;
  clubCount: number;
  departmentCount: number;
  noticeCount: number;
}

export default function WebmasterStatsPage() {
  const [stats, setStats] = useState<WebmasterStats>({
    resourceCount: 0,
    clubCount: 0,
    departmentCount: 0,
    noticeCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const fetchStats = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/staff/webmaster/stats");
      if (res.status === 401 || res.status === 403) {
        window.location.href = "/staff/login?from=/staff/webmaster/stats";
        return;
      }
      if (!res.ok) {
        console.error(`Stats API failed: ${res.status}`);
        return;
      }
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
        setLastUpdated(new Date().toLocaleTimeString());
      }
    } catch (err) {
      console.error("Failed to load statistics feed:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const totalEntities =
    stats.resourceCount + stats.clubCount + stats.departmentCount + stats.noticeCount;

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 pb-20">
      {/* Navigation & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-5">
        <div className="min-w-0">
          <Link
            href="/staff/webmaster/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-semibold mb-2 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Control Center</span>
          </Link>
          <div className="flex items-center gap-2 text-indigo-500 font-semibold text-xs mb-1">
            <Activity className="h-4 w-4 shrink-0" />
            <span>System Telemetry & Managed Inventory</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground truncate">
            Portal Directory Statistics
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5 max-w-2xl">
            Live database verification of all student documents, organizations, departmental records, and campus notices.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
          {lastUpdated && (
            <span className="text-[11px] text-muted-foreground font-mono hidden md:inline-block">
              Synced: {lastUpdated}
            </span>
          )}
          <button
            onClick={fetchStats}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition cursor-pointer disabled:opacity-50 shadow-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${refreshing ? "animate-spin" : ""}`} />
            <span>Refresh Stats</span>
          </button>
        </div>
      </div>

      {/* Aggregate Overview Card */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Total Monitored Public Records
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-foreground">
            {loading ? "..." : totalEntities}
          </div>
          <p className="text-xs text-muted-foreground">
            Aggregated assets currently served across public landing pages and departmental directories.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl shrink-0 self-start sm:self-auto">
          <ShieldCheck className="h-4 w-4" />
          <span>PostgreSQL Active Sync</span>
        </div>
      </div>

      {/* Detailed Domain Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Student Resources Metric */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between space-y-4 min-w-0">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Student Resources
              </span>
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500 shrink-0">
                <BookOpen className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-foreground">
              {loading ? "..." : stats.resourceCount}
            </p>
            <p className="text-[11px] text-muted-foreground line-clamp-2">
              Calendars, timetables, syllabi, counseling schedules, and downloads.
            </p>
          </div>

          <Link
            href="/staff/webmaster/resources"
            className="inline-flex items-center justify-between text-xs font-semibold text-primary hover:underline pt-2 border-t border-border/60"
          >
            <span>Manage Resources</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Campus Clubs Metric */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between space-y-4 min-w-0">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Campus Clubs
              </span>
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 shrink-0">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-foreground">
              {loading ? "..." : stats.clubCount}
            </p>
            <p className="text-[11px] text-muted-foreground line-clamp-2">
              e-Yantra, codex Club, cultural chapters, and technical societies.
            </p>
          </div>

          <Link
            href="/staff/webmaster/campus"
            className="inline-flex items-center justify-between text-xs font-semibold text-primary hover:underline pt-2 border-t border-border/60"
          >
            <span>Manage Clubs</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Departments Metric */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between space-y-4 min-w-0">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Departments
              </span>
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 shrink-0">
                <Building2 className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-foreground">
              {loading ? "..." : stats.departmentCount}
            </p>
            <p className="text-[11px] text-muted-foreground line-clamp-2">
              Academic branches, laboratory inventories, and HOD desk profiles.
            </p>
          </div>

          <Link
            href="/staff/webmaster/departments"
            className="inline-flex items-center justify-between text-xs font-semibold text-primary hover:underline pt-2 border-t border-border/60"
          >
            <span>Manage Showcases</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Notices Metric */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between space-y-4 min-w-0">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Notices & Circulars
              </span>
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-500 shrink-0">
                <FileText className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-foreground">
              {loading ? "..." : stats.noticeCount}
            </p>
            <p className="text-[11px] text-muted-foreground line-clamp-2">
              Active campus-wide advisories and administrative alerts published.
            </p>
          </div>

          <Link
            href="/staff/dashboard"
            className="inline-flex items-center justify-between text-xs font-semibold text-primary hover:underline pt-2 border-t border-border/60"
          >
            <span>View Circulars</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}