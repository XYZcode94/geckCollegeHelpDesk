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
} from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-border bg-card text-muted-foreground text-xs transition-colors duration-200">
      
      {/* ── 1. Top Emergency & Grievance Alert Bar ── */}
      <div className="border-b border-border/80 bg-secondary/50 py-3 px-4 sm:px-6 lg:px-8">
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
              Ambulance: <strong className="text-foreground font-mono">+91 94310-00112</strong>
            </span>
            <span className="hidden sm:inline text-border">•</span>
            <span className="flex items-center gap-1">
              Control Room: <strong className="text-foreground font-mono">Ext. 101 / 102</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/student/grievances/new"
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              <AlertTriangle className="h-3 w-3" />
              <span>Lodge Grievance</span>
            </Link>
            <span className="text-border">|</span>
            <Link
              href="/contact"
              className="font-semibold hover:text-foreground transition-colors"
            >
              Anti-Ragging Squad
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
                  Autonomous Institution • Govt. of Bihar
                </span>
              </div>
            </div>

            <p className="text-muted-foreground text-[11px] leading-relaxed pr-2">
              Established under the Department of Science, Technology and Technical Education. 
              Committed to technical excellence, industry research, and rural infrastructure transformation.
            </p>

            {/* Accreditation Registry Badges */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-[10px] font-bold text-foreground border border-border">
                <Award className="h-3 w-3 text-primary" />
                AICTE ID: 1-432891901
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-[10px] font-bold text-foreground border border-border">
                <ShieldCheck className="h-3 w-3 text-primary" />
                AISHE: C-12894
              </span>
            </div>

            {/* Contact Coordinates */}
            <div className="pt-2 space-y-1.5 text-[11px]">
              <div className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <span>Knowledge City, Campus Avenue, P.O. Engineering College, Pin — 800013</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="font-mono">principal@gecbihar.ac.in</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>Affiliated to Bihar Engineering University (BEU), Patna</span>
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
                  Computer Science (CSE)
                </Link>
              </li>
              <li>
                <Link href="/departments/aiml" className="hover:text-foreground transition-colors">
                  AI & Machine Learning
                </Link>
              </li>
              <li>
                <Link href="/departments/ece" className="hover:text-foreground transition-colors">
                  Electronics & Comm. (ECE)
                </Link>
              </li>
              <li>
                <Link href="/departments/ee" className="hover:text-foreground transition-colors">
                  Electrical Engg. (EE)
                </Link>
              </li>
              <li>
                <Link href="/departments/mech" className="hover:text-foreground transition-colors">
                  Mechanical Engg. (ME)
                </Link>
              </li>
              <li>
                <Link href="/departments/civil" className="hover:text-foreground transition-colors">
                  Civil Engineering (CE)
                </Link>
              </li>
              <li className="pt-1">
                <Link href="/departments" className="font-semibold text-primary flex items-center gap-1 hover:underline">
                  <span>Curriculum Directory</span>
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
                <Link href="/campus/hostels" className="hover:text-foreground transition-colors">
                  Hostel Administration
                </Link>
              </li>
              <li>
                <Link href="/campus/central-library" className="hover:text-foreground transition-colors">
                  Central Digital Library
                </Link>
              </li>
              <li>
                <Link href="/campus/robotics-club" className="hover:text-foreground transition-colors">
                  Technical & Coding Societies
                </Link>
              </li>
              <li>
                <Link href="/campus/sports-complex" className="hover:text-foreground transition-colors">
                  Sports & Gymnasium
                </Link>
              </li>
              <li>
                <Link href="/campus/medical-unit" className="hover:text-foreground transition-colors">
                  Health Centre & Dispensary
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-foreground transition-colors">
                  Campus Media Gallery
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
                  Semester Results & Grades
                </Link>
              </li>
              <li>
                <Link href="/notices" className="hover:text-foreground transition-colors font-medium">
                  Institutional Circulars
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:text-foreground transition-colors">
                  Syllabus & Course Handouts
                </Link>
              </li>
              <li>
                <Link href="/admission-help" className="hover:text-foreground transition-colors text-primary font-semibold">
                  Reporting & Counseling Desk
                </Link>
              </li>
              <li>
                <Link href="/student/grievances/track" className="hover:text-foreground transition-colors">
                  Track Grievance Tickets
                </Link>
              </li>
              <li className="pt-1">
                <Link 
                  href="/sitemap-directory" 
                  className="font-semibold text-primary flex items-center gap-1 hover:underline"
                >
                  <FolderTree className="h-3 w-3" />
                  <span>Visual Site Directory</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Official Administration & Portal Links */}
          <div>
            <h4 className="font-bold text-foreground uppercase text-[11px] tracking-wider mb-3 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-primary" />
              <span>Governance</span>
            </h4>
            <div className="space-y-2.5 text-[11px]">
              <div className="flex items-start gap-2">
                <Clock className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-foreground block">Academic Hours</span>
                  <span>10:00 AM – 05:00 PM</span>
                </div>
              </div>

              <div className="pt-2 border-t border-border space-y-1.5">
                <Link
                  href="/staff/login"
                  className="w-full inline-flex items-center justify-between px-3 py-1.5 rounded-xl border border-border bg-secondary text-foreground font-semibold hover:bg-muted transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <Lock className="h-3 w-3 text-primary" />
                    Faculty Portal
                  </span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>

                <Link
                  href="/admin"
                  className="w-full inline-flex items-center justify-between px-3 py-1.5 rounded-xl border border-border bg-secondary text-foreground font-semibold hover:bg-muted transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3 w-3 text-primary" />
                    Administration Panel
                  </span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>
              </div>

              <div className="pt-1 flex items-center gap-1.5 text-primary font-semibold text-[10px]">
                <Radio className="h-3 w-3 animate-pulse" />
                <span>BEU Patna Affiliated Zone</span>
              </div>
            </div>
          </div>

        </div>

        {/* ── 3. Bottom Legal, Credits & Copyright ── */}
        <div className="mt-12 border-t border-border pt-6 flex flex-col md:flex-row items-center justify-between text-[11px] text-muted-foreground gap-4">
          <div className="space-y-0.5 text-center md:text-left">
            <p className="font-medium text-foreground">
              © 2026 Government Engineering College. All Institutional Rights Reserved.
            </p>
            <p className="text-[10px]">
              Designed & Managed in compliance with the National Education Policy (NEP) guidelines.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 text-xs">
            <Link href="/sitemap-directory" className="font-semibold text-foreground hover:text-primary transition-colors flex items-center gap-1">
              <FolderTree className="h-3 w-3 text-primary" />
              <span>Site Map Tree</span>
            </Link>
            <span className="text-border">|</span>
            <Link href="/contact" className="hover:text-foreground transition-colors">
              Directory & Extension Desk
            </Link>
            <span className="text-border">|</span>
            <Link href="/notices" className="hover:text-foreground transition-colors">
              Tenders & Procurements
            </Link>
            <span className="text-border">|</span>
            <Link href="/campus" className="hover:text-foreground transition-colors">
              RTI Cell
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