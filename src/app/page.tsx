"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DEPARTMENTS } from "@/data/departments";
import {
  Building2,
  Bell,
  ArrowRight,
  BookOpen,
  ShieldAlert,
  Sparkles,
  ChevronRight,
  Compass,
  Award,
  Users,
  Landmark,
  ExternalLink,
  Laptop
} from "lucide-react";

interface Notice {
  id: string;
  title: string;
  description: string;
  isImportant: boolean;
  category: string;
  date: string;
}

interface DbDepartment {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  hod?: {
    id: string;
    fullName: string;
    email: string;
    phone?: string | null;
  } | null;
  publicProfile?: {
    id: string;
    hodName?: string | null;
    hodEmail?: string | null;
    hodPhone?: string | null;
    labOverview?: string | null;
    facilities?: string | null;
    placementStats?: string | null;
    laboratories?: string[] | null;
  } | null;
}

interface UnifiedDepartmentCard {
  id: string;
  code: string;
  name: string;
  description: string;
  hodName: string;
  labs: string;
  intakeText: string;
  targetHref: string;
}

export default function CollegeLandingPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [dbDepartments, setDbDepartments] = useState<DbDepartment[]>([]);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const res = await fetch("/api/notices");
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          setNotices(data.data);
        }
      } catch (err) {
        console.error("Failed to load announcements:", err);
      }
    };

    const fetchDepartments = async () => {
      try {
        const res = await fetch("/api/departments");
        const data = await res.json();
        if (data.success && Array.isArray(data.departments) && data.departments.length > 0) {
          setDbDepartments(data.departments);
        }
      } catch (err) {
        console.error("Failed to load departments from database:", err);
      }
    };

    fetchNotices();
    fetchDepartments();
  }, []);

  const topNotice = notices.length > 0 ? notices[0] : null;

  // Map database departments with fallbacks for unpopulated fields
  const displayedDepartments: UnifiedDepartmentCard[] =
    dbDepartments.length > 0
      ? dbDepartments.map((dept) => {
          const matchedStatic = Object.values(DEPARTMENTS).find(
            (s) => s.code.toLowerCase() === dept.code.toLowerCase()
          );

          const hod =
            dept.publicProfile?.hodName ||
            dept.hod?.fullName ||
            matchedStatic?.hodName ||
            "To be appointed soon";

          const description =
            dept.description ||
            matchedStatic?.overview ||
            "Course overview and academic details to be updated soon.";

          let labsText = "Information coming soon";
          if (dept.publicProfile?.labOverview) {
            labsText = dept.publicProfile.labOverview;
          } else if (
            Array.isArray(dept.publicProfile?.laboratories) &&
            dept.publicProfile.laboratories.length > 0
          ) {
            labsText = dept.publicProfile.laboratories.slice(0, 2).join(", ");
          } else if (matchedStatic && matchedStatic.labs.length > 0) {
            labsText = matchedStatic.labs.slice(0, 2).join(", ");
          }

          const intakeText = matchedStatic
            ? `${matchedStatic.intakeCapacity} Seats/Yr`
            : "60 Seats/Yr";

          const routeId = matchedStatic ? matchedStatic.id : dept.id;

          return {
            id: dept.id,
            code: dept.code,
            name: dept.name,
            description,
            hodName: hod,
            labs: labsText,
            intakeText,
            targetHref: `/departments/${routeId}`,
          };
        })
      : Object.values(DEPARTMENTS).map((s) => ({
          id: s.id,
          code: s.code,
          name: s.name,
          description: s.overview,
          hodName: s.hodName,
          labs: s.labs.slice(0, 2).join(", "),
          intakeText: `${s.intakeCapacity} Seats/Yr`,
          targetHref: `/departments/${s.id}`,
        }));

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* ── 1. Government Compliance Strip ── */}
      <div className="bg-muted/80 border-b border-border text-[11px] py-1.5 px-4 text-muted-foreground">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">बिहार सरकार | Government of Bihar</span>
            <span>•</span>
            <span>Department of Science, Technology & Technical Education</span>
          </div>
          <div className="flex items-center gap-3">
            <span>AICTE Institute Code: 1-XXXXXXXX</span>
            <span>•</span>
            <Link href="/contact" className="hover:text-foreground transition-colors">
              Helpline Desk
            </Link>
          </div>
        </div>
      </div>

      {/* ── 2. Official Institutional Masthead ── */}
      <div className="bg-card border-b border-border py-4 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 text-primary shrink-0 shadow-xs">
              <Landmark className="h-8 w-8 text-primary" />
            </div>
            <div>
              <div className="text-xs font-bold text-primary tracking-wider uppercase">
                राजकीय अभियंत्रण महाविद्यालय, किशनगंज
              </div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight text-foreground leading-tight">
                Government Engineering College, Kishanganj
              </h1>
              <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">
                Approved by AICTE, New Delhi • Affiliated to Bihar Engineering University (BEU), Patna
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto shrink-0">
            <Link
              href="/student/login"
              className="px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-bold text-foreground transition shadow-xs"
            >
              Student Portal
            </Link>
            <Link
              href="/admission-help"
              className="px-4 py-2 rounded-xl bg-primary hover:opacity-90 text-xs font-bold text-primary-foreground transition shadow-xs"
            >
              Admissions 2026
            </Link>
          </div>
        </div>
      </div>

      {/* ── 3. Visual Hero Showcase ── */}
      <section className="relative bg-linear-to-b from-primary/10 via-background to-background py-14 sm:py-20 border-b border-border overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 border border-primary/20 px-3 py-1 text-xs font-bold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Center of Engineering Excellence in Seemanchal, Bihar
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground leading-tight">
              Empowering Technical Innovation, Research & Rural Progress
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Equipping forward-thinking engineers through outcome-based AICTE curriculum, state-of-the-art laboratory suites, dedicated faculty mentors, and active placement initiatives.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/departments"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs sm:text-sm font-bold text-primary-foreground shadow-xs hover:opacity-90 transition"
              >
                <span>Explore Departments</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/campus"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-xs sm:text-sm font-bold text-foreground shadow-xs hover:bg-muted transition"
              >
                <Compass className="h-4 w-4 text-primary" />
                <span>Campus Life & Facilities</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. Live Notice Ticker ── */}
      <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-300">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <span className="shrink-0 font-bold uppercase rounded-md bg-amber-600 text-white px-2 py-0.5 text-[10px] tracking-wider">
              Urgent Notice
            </span>
            <span className="truncate font-medium">
              {topNotice ? (
                `${topNotice.title}: ${topNotice.description}`
              ) : (
                "B.Tech Odd Semester 2026-27 Enrollment & Document Verification window is open at the Central Auditorium."
              )}
            </span>
          </div>
          <Link
            href="/notices"
            className="shrink-0 font-bold underline hover:opacity-80 text-[11px] whitespace-nowrap"
          >
            All Circulars →
          </Link>
        </div>
      </div>

      {/* ── 5. Key Institutional Metrics ── */}
      <section className="border-b border-border bg-card py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-primary">6</div>
              <div className="text-xs font-semibold text-foreground uppercase tracking-wider">B.Tech Disciplines</div>
              <p className="text-[11px] text-muted-foreground">CSE, AIML, ECE, EE, Mech & Civil</p>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-primary">40+</div>
              <div className="text-xs font-semibold text-foreground uppercase tracking-wider">Advanced Labs</div>
              <p className="text-[11px] text-muted-foreground">e-Yantra Robotics, AI & Computing</p>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-primary">1,500+</div>
              <div className="text-xs font-semibold text-foreground uppercase tracking-wider">Active Students</div>
              <p className="text-[11px] text-muted-foreground">Full residential hostel blocks</p>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-primary">33+</div>
              <div className="text-xs font-semibold text-foreground uppercase tracking-wider">Acres Campus</div>
              <p className="text-[11px] text-muted-foreground">Mahesh Bathna, Kishanganj</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. Principal's Message & Notice Board ── */}
      <section className="py-12 bg-muted/20 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Principal's Desk */}
            <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-border">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <Award className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground uppercase tracking-wide">
                    From the Principal&apos;s Desk
                  </h3>
                  <p className="text-[11px] text-muted-foreground">Leadership message to prospective engineers</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-muted border border-border flex items-center justify-center text-primary font-bold text-xl shrink-0">
                  <Users className="h-8 w-8 text-muted-foreground/60" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">Principal, GEC Kishanganj</h4>
                  <p className="text-xs text-primary font-medium">Ph.D., Senior Academic Administrator</p>
                  <p className="text-[11px] text-muted-foreground">Govt. Engineering College Kishanganj</p>
                </div>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed italic">
                &ldquo;Welcome to Government Engineering College Kishanganj. Our institution strives to merge academic rigor with technical ingenuity. We provide a disciplined, ragging-free, and digitally empowered environment enabling the youth of Bihar to excel across engineering frontiers.&rdquo;
              </p>

              <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                <span className="text-[11px] text-muted-foreground font-mono">principal@geckishanganj.ac.in</span>
                <Link href="/contact" className="font-bold text-primary hover:underline inline-flex items-center gap-1">
                  <span>Contact Office</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Dynamic Notice Board */}
            <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wide">
                      Official Notice Board
                    </h3>
                    <p className="text-[11px] text-muted-foreground">Live circulars from database</p>
                  </div>
                </div>
                <Link
                  href="/notices"
                  className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
                >
                  <span>View All</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="space-y-2.5">
                {notices.slice(0, 4).map((notice) => (
                  <div
                    key={notice.id}
                    className="flex items-start justify-between p-3 rounded-xl border border-border bg-muted/20 hover:bg-muted/50 transition gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-bold uppercase rounded bg-primary/10 text-primary px-1.5 py-0.5 border border-primary/20">
                          {notice.category || "General"}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {new Date(notice.date).toLocaleDateString("en-IN", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-foreground truncate">{notice.title}</h4>
                      <p className="text-[11px] text-muted-foreground line-clamp-1">{notice.description}</p>
                    </div>

                    <Link
                      href="/notices"
                      className="shrink-0 p-1.5 rounded-lg border border-border hover:bg-background text-muted-foreground hover:text-primary transition"
                      title="Read Circular"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))}
                {notices.length === 0 && (
                  <div className="text-center py-8 text-xs text-muted-foreground">
                    Notice updates to be posted soon.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 7. Database-Driven Academic Departments ── */}
      <section className="py-12 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Academic Offerings</span>
              <h2 className="text-2xl font-black text-foreground">Undergraduate B.Tech Programs</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Curriculum programs under Bihar Engineering University
              </p>
            </div>
            <Link
              href="/departments"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline self-start sm:self-auto"
            >
              <span>Explore All Departments</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedDepartments.map((dept) => (
              <div
                key={dept.id}
                className="group rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-primary/50 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <span className="font-mono text-xs font-bold text-foreground px-2 py-0.5 rounded bg-muted border border-border">
                      {dept.code}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      {dept.intakeText}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    {dept.name}
                  </h3>

                  <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                    <p className="line-clamp-2">{dept.description}</p>
                    <div className="pt-2">
                      <span className="text-[10px] font-bold uppercase text-foreground">Laboratories: </span>
                      <span className="text-[11px]">{dept.labs}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-border flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground font-medium truncate max-w-[160px]">
                    HOD: {dept.hodName}
                  </span>
                  <Link
                    href={dept.targetHref}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline shrink-0"
                  >
                    <span>View Branch</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 8. Student Life, Facilities & Club Hub ── */}
      <section className="py-12 bg-muted/20 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Campus Life</span>
              <h2 className="text-2xl font-black text-foreground">Facilities & Student Societies</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Technical clubs, robotics lab, sports grounds, and residential accommodations
              </p>
            </div>
            <Link
              href="/campus"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline self-start sm:self-auto"
            >
              <span>View All Facilities</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Link
              href="/campus/hostel"
              className="group rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-primary/40 transition flex flex-col justify-between"
            >
              <div>
                <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                  <Building2 className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">Residential Hostels</h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">Separate secure boys & girls blocks with power backup and RO water.</p>
              </div>
              <div className="mt-4 pt-3 border-t border-border text-xs font-bold text-primary flex items-center justify-between">
                <span>View Blocks</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>

            <Link
              href="/campus/eyantra-club"
              className="group rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-primary/40 transition flex flex-col justify-between"
            >
              <div>
                <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                  <Laptop className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">e-Yantra Robotics</h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">Embedded systems, ROS2, computer vision, and national competitions.</p>
              </div>
              <div className="mt-4 pt-3 border-t border-border text-xs font-bold text-primary flex items-center justify-between">
                <span>Robotics Lab</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>

            <Link
              href="/campus/sports-club"
              className="group rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-primary/40 transition flex flex-col justify-between"
            >
              <div>
                <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                  <Award className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">GEC Sports Society</h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">Cricket, football, volleyball courts, and annual inter-branch tourneys.</p>
              </div>
              <div className="mt-4 pt-3 border-t border-border text-xs font-bold text-primary flex items-center justify-between">
                <span>Sports Grounds</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>

            <Link
              href="/resources/library"
              className="group rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-primary/40 transition flex flex-col justify-between"
            >
              <div>
                <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">Central Library</h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">85,000+ volumes, IEEE digital access, and 24/7 exam reading halls.</p>
              </div>
              <div className="mt-4 pt-3 border-t border-border text-xs font-bold text-primary flex items-center justify-between">
                <span>Digital Library</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── 9. Official Helplines & Safety Contacts ── */}
      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 transition-colors">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-red-500/20 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 text-white shrink-0">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">
                    24/7 Campus Emergency & Student Helplines
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Official response lines for medical ambulance, security gate, and anti-ragging cell.
                  </p>
                </div>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition shadow-xs"
              >
                Contact & Response Desk
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="bg-card p-3 rounded-xl border border-border shadow-xs">
                <span className="text-muted-foreground text-[10px] uppercase font-bold block">Medical Ambulance (24/7)</span>
                <a href="tel:+9118000019912" className="text-sm font-extrabold text-red-600 dark:text-red-400 hover:underline">
                  +91 1800-001-9912
                </a>
              </div>
              <div className="bg-card p-3 rounded-xl border border-border shadow-xs">
                <span className="text-muted-foreground text-[10px] uppercase font-bold block">Campus Security Gate</span>
                <a href="tel:+9118000019911" className="text-sm font-extrabold text-foreground hover:underline">
                  +91 1800-001-9911
                </a>
              </div>
              <div className="bg-card p-3 rounded-xl border border-border shadow-xs">
                <span className="text-muted-foreground text-[10px] uppercase font-bold block">Fire Safety Control</span>
                <a href="tel:+9118000019913" className="text-sm font-extrabold text-foreground hover:underline">
                  +91 1800-001-9913
                </a>
              </div>
              <div className="bg-card p-3 rounded-xl border border-border shadow-xs">
                <span className="text-muted-foreground text-[10px] uppercase font-bold block">Anti-Ragging Squad</span>
                <a href="tel:+9118000019914" className="text-sm font-extrabold text-foreground hover:underline">
                  +91 1800-001-9914
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}