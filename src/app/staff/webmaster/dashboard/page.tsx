"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Users,
  Building2,
  ArrowRight,
  RefreshCw,
  FileText,
  FileSpreadsheet,
  CalendarDays,
  Images,
  Sparkles,
  ExternalLink,
  ShieldAlert,
  GraduationCap,
  Activity,
  Layers,
  CheckCircle2,
  ShieldCheck,
  Trophy,
  UserCog,
} from "lucide-react";

interface WebmasterStats {
  departmentCount: number;
  facultyCount: number;
  staffCount: number;
  antiRaggingCount: number;
  resourceCount: number;
  clubCount: number;
  featureCount: number;
  noticeCount: number;
  pendingVerifications?: number;
}

export default function WebmasterDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<WebmasterStats>({
    departmentCount: 0,
    facultyCount: 0,
    staffCount: 0,
    antiRaggingCount: 0,
    resourceCount: 0,
    clubCount: 0,
    featureCount: 0,
    noticeCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  const loadStats = async () => {
    try {
      const res = await fetch(`/api/staff/webmaster/stats?ts=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.status === 401 || res.status === 403) {
        router.replace("/staff/login?from=/staff/webmaster/dashboard");
        return;
      }
      if (!res.ok) throw new Error("Stats request failed");
      const data = await res.json();
      if (data.success && data.stats) {
        setStats({
          departmentCount: data.stats.departmentCount ?? 0,
          facultyCount: data.stats.facultyCount ?? 0,
          staffCount: data.stats.staffCount ?? 0,
          antiRaggingCount: data.stats.antiRaggingCount ?? 0,
          resourceCount: data.stats.resourceCount ?? 0,
          clubCount: data.stats.clubCount ?? 0,
          featureCount: data.stats.featureCount ?? 0,
          noticeCount: data.stats.noticeCount ?? 0,
          pendingVerifications: data.stats.pendingVerifications ?? 0,
        });
        setLastSync(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      }
    } catch (err) {
      console.error("Failed to load portal stats:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchStats = () => {
    setRefreshing(true);
    void loadStats();
  };

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/staff/webmaster/stats?ts=${Date.now()}`, { cache: "no-store" })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) {
          router.replace("/staff/login?from=/staff/webmaster/dashboard");
          return;
        }
        if (!res.ok) throw new Error("Stats request failed");
        const data = await res.json();
        if (!cancelled && data.success && data.stats) {
          setStats({
            departmentCount: data.stats.departmentCount ?? 0,
            facultyCount: data.stats.facultyCount ?? 0,
            staffCount: data.stats.staffCount ?? 0,
            antiRaggingCount: data.stats.antiRaggingCount ?? 0,
            resourceCount: data.stats.resourceCount ?? 0,
            clubCount: data.stats.clubCount ?? 0,
            featureCount: data.stats.featureCount ?? 0,
            noticeCount: data.stats.noticeCount ?? 0,
          });
          setLastSync(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
        }
      })
      .catch((err) => {
        console.error("Failed to load portal stats:", err);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const statCards = [
    {
      label: "Departments",
      value: stats.departmentCount,
      href: "/staff/webmaster/departments",
      icon: Building2,
      sub: "Active Branches",
    },
    {
      label: "Faculty",
      value: stats.facultyCount,
      href: "/staff/webmaster/faculty",
      icon: GraduationCap,
      sub: "Teaching & HOD",
    },
    {
      label: "Staff",
      value: stats.staffCount,
      href: "/staff/webmaster/staff",
      icon: UserCog,
      sub: "Admin & Support",
    },
    {
      label: "Anti-Ragging / IC",
      value: stats.antiRaggingCount,
      href: "/staff/webmaster/anti-ragging",
      icon: ShieldAlert,
      sub: "Council Members",
    },
    {
      label: "Resources",
      value: stats.resourceCount,
      href: "/staff/webmaster/resources",
      icon: BookOpen,
      sub: "Curricular Docs",
    },
    {
      label: "Clubs & Living",
      value: stats.clubCount + stats.featureCount,
      href: "/staff/webmaster/campus",
      icon: Sparkles,
      sub: `${stats.clubCount} Clubs, ${stats.featureCount} Facilities`,
    },
    {
      label: "Notices",
      value: stats.noticeCount,
      href: "/staff/webmaster/notices",
      icon: FileText,
      sub: "Active Circulars",
    },
  ];

  const modules = [
    {
      title: "Anti-Ragging & Internal Committee",
      desc: "Link faculty members, configure statutory Presiding Officers, verify phone helplines, and update SHe-Box portal links.",
      href: "/staff/webmaster/anti-ragging",
      icon: ShieldAlert,
      tag: "Statutory Council",
      highlights: ["Presiding Officer setup", "Direct phone/email triggers", "SHe-Box gateway sync"],
    },
    {
      title: "Department Showcase Profiles",
      desc: "Manage branch landing pages (CSE, AIML, ECE, Civil, Mech, EE) including laboratory equipment lists and HOD addresses.",
      href: "/staff/webmaster/departments",
      icon: Building2,
      tag: "Branch CMS",
      highlights: ["HOD desk messages", "Lab infrastructure & specs", "Placement records & honors"],
    },
    {
      title: "Faculty Directory Hub",
      desc: "Manage academic teaching faculty, HOD assignments, qualifications, offices, and live website/app directory sync.",
      href: "/staff/webmaster/faculty",
      icon: Users,
      tag: "Academic Faculty",
      highlights: ["Teaching & HOD roles only", "Qualification & bio sync", "Live website & app refresh"],
    },
    {
      title: "Staff Management Hub",
      desc: "Provision and manage Admission Staff, Security Guards, Web & App Maintainers, Lab Technicians, Wardens, Clerks, and Operations staff.",
      href: "/staff/webmaster/staff",
      icon: UserCog,
      tag: "Staff Roster",
      highlights: ["Admission & security staff", "Web & app maintainers", "Role presets & status controls"],
    },
    {
      title: "Student Curricular Resources",
      desc: "Upload and publish syllabus PDFs, exam seatings, academic calendars, and counseling services for student access.",
      href: "/staff/webmaster/resources",
      icon: BookOpen,
      tag: "Academics",
      highlights: ["BEU syllabus repositories", "Timetables & seating plans", "Career counseling desk"],
    },
    {
      title: "Academic Repository",
      desc: "Manage branch- and semester-specific syllabus documents, previous-year papers, and mid-semester papers.",
      href: "/staff/webmaster/academic-repository",
      icon: FileSpreadsheet,
      tag: "Syllabus & Exams",
      highlights: ["Upload and edit documents", "Set branch, semester, and year", "Verify and publish for students"],
    },
    {
      title: "Timetable Administration",
      desc: "Manage schedules, periods, verified PDFs, publication, and archival by academic year and admission batch.",
      href: "/staff/webmaster/timetables",
      icon: FileSpreadsheet,
      tag: "Academic Schedules",
      highlights: ["2026–2027 academic year", "Admission batches 2023–2026", "Manage publishing and archived routines"],
    },
    {
      title: "Academic Calendar & Holidays",
      desc: "Manage annual holiday lists, source PDFs, verified content, publication, and archival.",
      href: "/staff/webmaster/academic-calendar",
      icon: CalendarDays,
      tag: "Academic Calendar",
      highlights: ["Dynamic calendar-year filters", "Holiday and vacation events", "Verified PDF downloads"],
    },
    {
      title: "Campus Photo Gallery",
      desc: "Manage event albums, cover images, Google Drive photo folders, and public visibility.",
      href: "/staff/webmaster/gallery",
      icon: Images,
      tag: "Campus Archive",
      highlights: ["Sports and Freshers albums", "Database-backed metadata", "Publish, archive, and cover controls"],
    },
    {
      title: "Sports Society & Houses",
      desc: "Manage house names, colors, mottos, roster links, championship history, sports disciplines, and varsity teams.",
      href: "/staff/webmaster/sports-society",
      icon: Trophy,
      tag: "Sports CMS",
      highlights: ["House-colored public cards and details", "Championship points and titles", "Varsity team roster and achievements"],
    },
    {
      title: "Clubs, Hostels & Campus Dining",
      desc: "Oversee e-Yantra, Codex club leads, cultural chapters, campus living facilities, and rotating weekly mess dining menus.",
      href: "/staff/webmaster/campus",
      icon: Layers,
      tag: "Student Life",
      highlights: ["Club lead assignments", "Weekly hostel dining plans", "Campus facility guides"],
    },
    {
      title: "Notice Board & Ticker Broadcast",
      desc: "Post urgent college announcements, tender notifications, admission dates, and live ticker alerts running on the homepage.",
      href: "/staff/webmaster/notices",
      icon: FileText,
      tag: "Broadcast",
      highlights: ["Homepage ticker alerts", "Departmental circulars", "PDF document attachments"],
    },
    {
      title: "Account Verification",
      desc: "Verify student and staff accounts, flag incorrect details with a correction note, and optionally assign staff verifiers.",
      href: "/staff/webmaster/verifications",
      icon: ShieldCheck,
      tag: `${stats.pendingVerifications ?? 0} Pending`,
      highlights: ["Students & staff queues", "Flag fields with correction note", "Optional verifier assignment"],
    },
    {
      title: "Academic Management · Semester Progression",
      desc: "Configure academic sessions, promote batches in bulk with exclusions, approve student semester corrections, and audit history.",
      href: "/staff/webmaster/semester-progression",
      icon: GraduationCap,
      tag: "Academic Progression",
      highlights: ["Session & batch rules", "Bulk promotion with exclusions", "Student correction reports & history"],
    },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8 pb-24">
      {/* ── Top Command Bar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-primary">
            <Activity className="h-3.5 w-3.5" />
            <span>Digital Operations Command</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Webmaster Control Center
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Real-time status monitoring and CMS governance across all public GEC Kishanganj portals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
          {lastSync && (
            <span className="text-[11px] font-mono text-muted-foreground hidden md:inline-block">
              Synced {lastSync}
            </span>
          )}

          <button
            onClick={fetchStats}
            disabled={refreshing}
            className="flex-1 sm:flex-initial justify-center min-h-11 sm:min-h-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold transition cursor-pointer text-foreground shadow-xs disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-primary" : ""}`} />
            <span>Sync Stats</span>
          </button>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-initial justify-center min-h-11 sm:min-h-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition shadow-xs cursor-pointer"
          >
            <span>Public Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* ── 7-Metric Stat Deck ── */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3.5 sm:gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link
              key={idx}
              href={card.href}
              className="rounded-2xl border border-border bg-card p-4 hover:border-primary/40 transition-all group flex flex-col justify-between space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
              </div>

              <div>
                <p className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
                  {loading ? "..." : card.value}
                </p>
                <p className="text-[11px] text-muted-foreground truncate mt-0.5 font-medium">
                  {card.sub}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* ── CMS Operational Modules ── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground font-mono">
            Core Public Modules
          </h2>
          <span className="text-xs font-mono text-muted-foreground">
            {modules.length} Modules Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-5 hover:border-primary/40 transition-all group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center text-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-muted text-muted-foreground border border-border">
                      {mod.tag}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {mod.desc}
                    </p>
                  </div>

                  <ul className="text-xs text-muted-foreground space-y-1.5 pt-3 border-t border-border/60">
                    {mod.highlights.map((h, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="h-3 w-3 text-primary shrink-0" />
                        <span className="truncate">{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={mod.href}
                  className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl border border-border bg-muted/40 hover:bg-foreground hover:text-background font-bold text-xs transition-all"
                >
                  <span>Open Console</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}