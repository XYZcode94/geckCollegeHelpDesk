"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  MapPin,
  Mail,
  ShieldCheck,
  Lock,
  Clock,
  ExternalLink,
  GraduationCap,
  AlertTriangle,
  LifeBuoy,
  BookOpen,
  Award,
  Globe,
  Radio,
  ArrowUpRight,
  ShieldAlert,
  FolderTree,
  PhoneCall,
  Sparkles,
} from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-border bg-card text-muted-foreground text-xs transition-colors duration-200">
      
      {/* ── 1. Top Emergency & Grievance Alert Bar ── */}
      <div className="border-b border-border/80 bg-muted/40 py-3 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-3 text-[11px]">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
            <span className="flex items-center gap-1.5 font-bold text-foreground">
              <ShieldAlert className="h-3.5 w-3.5 text-primary" />
              24/7 Campus Emergency Desk:
            </span>
            <a
              href="tel:+9118000019911"
              className="font-mono font-bold text-primary hover:underline"
            >
              Toll-Free: 1800-001-9911
            </a>
            <span className="hidden sm:inline text-border">•</span>
            <span className="flex items-center gap-1">
              Ambulance: <strong className="text-foreground font-mono">+91 1800-001-9912</strong>
            </span>
            <span className="hidden sm:inline text-border">•</span>
            <span className="flex items-center gap-1">
              Security Gate: <strong className="text-foreground font-mono">Ext. 101 / 102</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/student/grievances/new"
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              <AlertTriangle className="h-3 w-3 text-amber-500" />
              <span>Lodge Grievance</span>
            </Link>
            <span className="text-border">|</span>
            <Link
              href="/contact"
              className="font-semibold hover:text-foreground transition-colors"
            >
              Anti-Ragging Cell
            </Link>
          </div>
        </div>
      </div>

      {/* ── 2. Main Footer Directory Matrix ── */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          
          {/* Institutional Bio & Location (2 Cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs shrink-0">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <span className="font-extrabold text-sm text-foreground block leading-tight">
                  Government Engineering College
                </span>
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                  Kishanganj, Bihar • Affiliated to BEU Patna
                </span>
              </div>
            </div>

            <p className="text-muted-foreground text-[11px] leading-relaxed pr-2">
              Established under the Department of Science, Technology and Technical Education, Government of Bihar. 
              Approved by AICTE, New Delhi, and affiliated with Bihar Engineering University (BEU), Patna.
            </p>

            {/* Accreditation Registry Badges */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[10px] font-bold text-foreground border border-border">
                <Award className="h-3 w-3 text-primary" />
                AICTE Code: 1-XXXXXXXX
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="h-3 w-3" />
                BEU College Code: 116
              </span>
            </div>

            {/* Contact Coordinates */}
            <div className="pt-2 space-y-1.5 text-[11px]">
              <div className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <span>Mahesh Bathna, Kishanganj, Bihar — 855107</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="font-mono">principal@geckishanganj.ac.in</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>Department of Science, Technology & Technical Education</span>
              </div>
            </div>
          </div>

          {/* Column 1: Academic Programs */}
          <div>
            <h4 className="font-bold text-foreground uppercase text-[11px] tracking-wider mb-3 flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-primary" />
              <span>Departments</span>
            </h4>
            <ul className="space-y-2 text-[11px]">
              <li>
                <Link href="/departments/cse" className="hover:text-foreground transition-colors">
                  Computer Science & Engg. (CSE)
                </Link>
              </li>
              <li>
                <Link href="/departments/aiml" className="hover:text-foreground transition-colors">
                  AI & Machine Learning (AIML)
                </Link>
              </li>
              <li>
                <Link href="/departments/ece" className="hover:text-foreground transition-colors">
                  Electronics & Comm. (ECE)
                </Link>
              </li>
              <li>
                <Link href="/departments/ee" className="hover:text-foreground transition-colors">
                  Electrical Engineering (EE)
                </Link>
              </li>
              <li>
                <Link href="/departments/mech" className="hover:text-foreground transition-colors">
                  Mechanical Engineering (ME)
                </Link>
              </li>
              <li>
                <Link href="/departments/civil" className="hover:text-foreground transition-colors">
                  Civil Engineering (CE)
                </Link>
              </li>
              <li className="pt-1">
                <Link href="/departments" className="font-semibold text-primary flex items-center gap-1 hover:underline">
                  <span>Explore All Curriculums</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Student Life & Facilities */}
          <div>
            <h4 className="font-bold text-foreground uppercase text-[11px] tracking-wider mb-3 flex items-center gap-1.5">
              <LifeBuoy className="h-3.5 w-3.5 text-primary" />
              <span>Campus Life</span>
            </h4>
            <ul className="space-y-2 text-[11px]">
              <li>
                <Link href="/campus/hostel" className="hover:text-foreground transition-colors">
                  Residential Hostels (Boys/Girls)
                </Link>
              </li>
              <li>
                <Link href="/campus/mess" className="hover:text-foreground transition-colors">
                  Dining & Mess Committee
                </Link>
              </li>
              <li>
                <Link href="/resources/library" className="hover:text-foreground transition-colors">
                  Central Digital Library
                </Link>
              </li>
              <li>
                <Link href="/campus/eyantra-club" className="hover:text-foreground transition-colors">
                  e-Yantra Robotics Lab
                </Link>
              </li>
              <li>
                <Link href="/campus/sports-club" className="hover:text-foreground transition-colors">
                  Athletic & Sports Grounds
                </Link>
              </li>
              <li>
                <Link href="/resources/health" className="hover:text-foreground transition-colors">
                  Dispensary & Health Centre
                </Link>
              </li>
              <li className="pt-1">
                <Link href="/campus" className="font-semibold text-primary flex items-center gap-1 hover:underline">
                  <span>View All Societies</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Examination & Governance */}
          <div>
            <h4 className="font-bold text-foreground uppercase text-[11px] tracking-wider mb-3 flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-primary" />
              <span>Academic Cell</span>
            </h4>
            <ul className="space-y-2 text-[11px]">
              <li>
                <Link href="/results" className="hover:text-foreground transition-colors font-medium">
                  Semester Results & Grade Cards
                </Link>
              </li>
              <li>
                <Link href="/notices" className="hover:text-foreground transition-colors font-medium">
                  Official Notices & Circulars
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:text-foreground transition-colors">
                  Academic Syllabi & Portals
                </Link>
              </li>
              <li>
                <Link href="/admission-help" className="hover:text-foreground transition-colors text-primary font-semibold">
                  Admissions & Verification Desk
                </Link>
              </li>
              <li>
                <Link href="/student/grievances/track" className="hover:text-foreground transition-colors">
                  Track Grievance Status
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground transition-colors">
                  Campus Directory & Helplines
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Official Portals & Authentication */}
          <div>
            <h4 className="font-bold text-foreground uppercase text-[11px] tracking-wider mb-3 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-primary" />
              <span>Portals</span>
            </h4>
            <div className="space-y-2.5 text-[11px]">
              <div className="flex items-start gap-2">
                <Clock className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-foreground block">Working Hours</span>
                  <span>09:00 AM – 05:00 PM IST</span>
                </div>
              </div>

              <div className="pt-2 border-t border-border space-y-1.5">
                <Link
                  href="/student/login"
                  className="w-full inline-flex items-center justify-between px-3 py-1.5 rounded-xl border border-border bg-background text-foreground font-semibold hover:border-primary hover:text-primary transition-colors shadow-xs"
                >
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5 text-primary" />
                    Student Login
                  </span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>

                <Link
                  href="/staff/login"
                  className="w-full inline-flex items-center justify-between px-3 py-1.5 rounded-xl border border-border bg-background text-foreground font-semibold hover:border-primary hover:text-primary transition-colors shadow-xs"
                >
                  <span className="flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-primary" />
                    Staff Workspace
                  </span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>

                <Link
                  href="/admin"
                  className="w-full inline-flex items-center justify-between px-3 py-1.5 rounded-xl border border-border bg-background text-foreground font-semibold hover:border-primary hover:text-primary transition-colors shadow-xs"
                >
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Admin Console
                  </span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>
              </div>

              <div className="pt-1 flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-[10px]">
                <Radio className="h-3 w-3 animate-pulse" />
                <span>BEU Examination Network</span>
              </div>
            </div>
          </div>

        </div>

        {/* ── 3. Bottom Legal, Credits & Copyright ── */}
        <div className="mt-12 border-t border-border pt-6 flex flex-col md:flex-row items-center justify-between text-[11px] text-muted-foreground gap-4">
          <div className="space-y-0.5 text-center md:text-left">
            <p className="font-medium text-foreground">
              © 2026 Government Engineering College, Kishanganj. All Institutional Rights Reserved.
            </p>
            <p className="text-[10px]">
              Approved by AICTE, New Delhi • Affiliated with Bihar Engineering University (BEU), Patna.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 text-xs">
            <Link href="/notices" className="hover:text-foreground transition-colors">
              Public Notices
            </Link>
            <span className="text-border">|</span>
            <Link href="/contact" className="hover:text-foreground transition-colors">
              Helplines Desk
            </Link>
            <span className="text-border">|</span>
            <Link href="/admission-help" className="hover:text-foreground transition-colors">
              Admissions 2026
            </Link>
            <span className="text-border">|</span>
            <Link
              href="/developer"
              className="text-foreground font-bold hover:text-primary transition-colors flex items-center gap-1"
            >
              <span>Engineering Team</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;