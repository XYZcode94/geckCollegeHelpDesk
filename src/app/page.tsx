"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DEPARTMENTS } from "@/data/departments";
import { 
  Building2, 
  FileText, 
  Bell, 
  Calendar, 
  ArrowRight,
  HelpCircle,
  Stethoscope,
  Utensils,
  BookOpen,
  ShieldAlert,
  Clock,
  Sparkles,
  ChevronRight
} from "lucide-react";

interface Notice {
  id: string;
  title: string;
  description: string;
  isImportant: boolean;
  category: string;
  date: string;
}

export default function GovernmentHelpdeskHome() {
  const [topNotice, setTopNotice] = useState<Notice | null>(null);

  useEffect(() => {
    const fetchTopNotice = async () => {
      try {
        const res = await fetch("/api/notices");
        const data = await res.json();
        if (data.success && data.data.length > 0) {
          // Strictly capture only the latest top notice
          setTopNotice(data.data[0]);
        }
      } catch (err) {
        console.error("Failed to load ticker notice:", err);
      }
    };

    fetchTopNotice();
  }, []);

  const quickHelpdeskLinks = [
    {
      title: "Admission Reporting Desk",
      desc: "Counseling steps, verification checklist & fee challan details",
      href: "/admission-help",
      icon: FileText,
      badge: "Active Reporting",
      badgeColor: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800",
    },
    {
      title: "Official Notice Board",
      desc: "Administrative circulars, holiday lists & semester notifications",
      href: "/notices",
      icon: Bell,
      badge: "Updated Daily",
      badgeColor: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800",
    },
    {
      title: "Exam Seating & Datesheet",
      desc: "Mid-sem/end-sem timetables, hall tickets & exam hall allotments",
      href: "/notices",
      icon: Calendar,
      badge: "Spring 2026",
      badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800",
    },
    {
      title: "Library Catalog & Seats",
      desc: "Book availability check, book renewal & reading hall seat tracker",
      href: "/resources",
      icon: BookOpen,
      badge: "Open 24/7",
      badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-300 dark:border-indigo-800",
    },
  ];

  // Show only top 3 featured departments on the homepage
  const featuredDepartments = Object.values(DEPARTMENTS).slice(0, 3);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300">
      
      {/* 1. Official Government Header */}
      <section className="bg-card text-card-foreground border-b-4 border-indigo-600 dark:border-indigo-500 transition-colors duration-300">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-1.5 rounded bg-indigo-600/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 border border-indigo-600/20">
              <Sparkles className="h-3 w-3" />
              Department of Higher & Technical Education
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
              Government Engineering College — Student & Admission Helpdesk
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Centralized student facilitation portal for academic circulars, exam schedules, reporting guidance, and campus services.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Top Single Circular Alert Ticker */}
      <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-400">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="shrink-0 font-bold uppercase rounded bg-amber-600 text-white px-2 py-0.5 text-[10px] dark:bg-amber-700">
              Latest Circular
            </span>
            <span className="truncate font-medium">
              {topNotice ? (
                `${topNotice.title}: ${topNotice.description}`
              ) : (
                "CIR-2026/89: Physical Reporting & Document Verification for 2026-27 Enrollment commences at Main Auditorium."
              )}
            </span>
          </div>
          <Link
            href="/notices"
            className="shrink-0 font-bold underline hover:text-amber-700 dark:hover:text-amber-300 text-[11px] whitespace-nowrap"
          >
            View Notice Board →
          </Link>
        </div>
      </div>

      {/* 3. Primary Helpdesk Grid (Curated Cards + View All Link) */}
      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="border-b border-border pb-3 mb-6 flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold uppercase tracking-wide text-foreground flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              Student Facilitation & Service Desks
            </h2>
            <Link
              href="/resources"
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <span>View All Services</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {quickHelpdeskLinks.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Link
                  key={idx}
                  href={item.href}
                  className="group rounded-xl border border-border bg-card text-card-foreground p-5 shadow-sm hover:border-indigo-600 dark:hover:border-indigo-500 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className={`rounded px-2 py-0.5 text-[10px] font-bold border ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    </div>

                    <h3 className="mt-4 text-sm font-bold text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    <span>Access Desk</span>
                    <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Branch-Wise Academic Helpdesk Directory (Featured + View All Link) */}
      <section className="py-10 bg-muted/30 border-y border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="border-b border-border pb-3 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold uppercase tracking-wide text-foreground flex items-center gap-2">
                <Building2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                Departmental Help Desks
              </h2>
              <p className="text-xs text-muted-foreground">
                Heads of Department, Lab Attendants, and Subject Coordinators.
              </p>
            </div>
            
            <Link
              href="/departments"
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline self-start sm:self-auto"
            >
              <span>View All Departments</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredDepartments.map((dept) => (
              <div
                key={dept.id}
                className="rounded-xl border border-border bg-card text-card-foreground p-5 shadow-sm flex flex-col justify-between transition-colors hover:border-indigo-600/40"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-border pb-2.5">
                    <span className="rounded bg-muted px-2 py-0.5 text-xs font-bold text-foreground border border-border font-mono">
                      Code: {dept.code}
                    </span>
                    <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      09:30 - 17:00
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-foreground">
                    {dept.name}
                  </h3>

                  <div className="mt-3 rounded-lg bg-muted/40 p-3 border border-border text-xs space-y-1">
                    <div className="text-muted-foreground font-semibold text-[10px] uppercase tracking-wider">HOD In-Charge:</div>
                    <div className="font-bold text-foreground">{dept.hodName}</div>
                    <div className="text-muted-foreground text-[11px]">Intake: {dept.intakeCapacity} Seats/Year</div>
                    <div className="text-indigo-600 dark:text-indigo-400 text-[11px] truncate font-medium">
                      {dept.faculty[0]?.email || `hod.${dept.id}@geccampus.edu.in`}
                    </div>
                  </div>

                  <div className="mt-3">
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">Main Laboratories:</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {dept.labs.slice(0, 2).map((lab, lIdx) => (
                        <span key={lIdx} className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded border border-border">
                          {lab}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-border flex items-center justify-between">
                  <Link
                    href={`/departments/${dept.id}`}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                  >
                    <span>View Faculty & Syllabus</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. 24/7 Emergency Helplines */}
      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/20 p-6 transition-colors">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-red-200 dark:border-red-900/50 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 text-white">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-red-950 dark:text-red-300">
                    24/7 Campus Emergency & Student Safety Helplines
                  </h3>
                  <p className="text-xs text-red-800 dark:text-red-400/80">
                    Toll-free emergency lines for campus security, anti-ragging squad, and medical ambulance dispatch.
                  </p>
                </div>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition-colors shadow-sm"
              >
                Open Full Helpdesk Directory
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="bg-card p-3 rounded-lg border border-red-100 dark:border-red-900/30">
                <span className="text-muted-foreground text-[10px] uppercase font-bold block">Medical Ambulance</span>
                <a href="tel:+9118000019912" className="text-sm font-extrabold text-red-600 dark:text-red-400 hover:underline">
                  +91 1800-001-9912
                </a>
              </div>
              <div className="bg-card p-3 rounded-lg border border-red-100 dark:border-red-900/30">
                <span className="text-muted-foreground text-[10px] uppercase font-bold block">Security Control Room</span>
                <a href="tel:+9118000019911" className="text-sm font-extrabold text-foreground hover:underline">
                  +91 1800-001-9911
                </a>
              </div>
              <div className="bg-card p-3 rounded-lg border border-red-100 dark:border-red-900/30">
                <span className="text-muted-foreground text-[10px] uppercase font-bold block">Anti-Ragging Squad</span>
                <a href="tel:+9118000019914" className="text-sm font-extrabold text-foreground hover:underline">
                  +91 1800-001-9914
                </a>
              </div>
              <div className="bg-card p-3 rounded-lg border border-red-100 dark:border-red-900/30">
                <span className="text-muted-foreground text-[10px] uppercase font-bold block">Hostel Warden Desk</span>
                <a href="tel:+919876511221" className="text-sm font-extrabold text-foreground hover:underline">
                  +91 98765 11221
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}