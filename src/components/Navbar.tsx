"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUIStore } from "@/store/useUIStore";
import { ThemeToggle } from "@/components/ThemeToggle";
import Image from "next/image";
import { ABOUT_LINKS } from "@/lib/aboutLinks";

import {
  Menu,
  X,
  ChevronDown,
  Building2,
  BellRing,
  Phone,
  BookOpen,
  FileSpreadsheet,
  Compass,
  FileCheck,
  User,
  Briefcase,
  ShieldCheck,
  ShieldAlert,
  LogIn,
  Home,
  ExternalLink,
  ArrowRight,
  GraduationCap,
  Info,
  Images,
  Smartphone,
  History,
  MapPin,
  Award,
  Cpu,
  Zap,
  Cog,
  Radio,
} from "lucide-react";

function getAboutIcon(href: string) {
  switch (href) {
    case "/about/history":
      return History;
    case "/about/principals-message":
      return User;
    case "/about/vision-mission":
      return Compass;
    case "/about/administration":
      return ShieldCheck;
    case "/about/affiliation":
      return Award;
    case "/about/allotment-surrender":
      return FileSpreadsheet;
    case "/about/visit-us":
      return MapPin;
    case "/about/contact-us":
      return Phone;
    case "/about/about-logo":
      return Images;
    default:
      return Info;
  }
}

function getDeptIcon(code?: string) {
  const c = (code || "").toUpperCase();
  if (c.includes("CSE") || c.includes("AI") || c.includes("IT")) return Cpu;
  if (c.includes("ECE") || c.includes("ETC")) return Radio;
  if (c.includes("EE") || c.includes("ELE")) return Zap;
  if (c.includes("ME")) return Cog;
  return Building2;
}

interface StudentSession {
  id: string;
  fullName: string;
  regNo: string;
  rollNo: string;
  email: string;
  department?: string;
  profileImage?: string | null;
}

interface StaffSession {
  fullName: string;
  role: string;
  email?: string;
  profileImage?: string | null;
  avatarUrl?: string | null;
  effectivePhotoUrl?: string | null;
}

export interface DepartmentNav {
  name: string;
  code: string;
  href: string;
}

interface NavbarProps {
  initialDepartments?: DepartmentNav[];
}

const ROLE_ROUTE_MAP: Record<string, string> = {
  WEBMASTER: "/staff/webmaster/dashboard",
  HOD: "/staff/hod/dashboard",
  FACULTY: "/staff/faculty/dashboard",
  LIBRARIAN: "/staff/librarian/dashboard",
  WARDEN: "/staff/hostel/dashboard",
  HOSTEL_INCHARGE: "/staff/hostel/dashboard",
  MESS_INCHARGE: "/staff/hostel/dashboard",
  LAB_ASSISTANT: "/staff/lab/dashboard",
  REGISTRAR: "/staff/registrar/dashboard",
  DEAN: "/staff/dean/dashboard",
  CLERK: "/staff/registrar/dashboard",
  ACCOUNTANT: "/staff/accounts/dashboard",
  ACCOUNTANT_CLERK: "/staff/accounts/dashboard",
  GUARD: "/staff/security/dashboard",
  OTHER: "/staff/security/dashboard",
  STAFF: "/staff/dashboard",
  ADMIN: "/admin",
};

export const Navbar: React.FC<NavbarProps> = ({ initialDepartments = [] }) => {
  const pathname = usePathname();
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useUIStore();

  const [mounted, setMounted] = useState(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const [deptDropdownOpen, setDeptDropdownOpen] = useState(false);
  const [campusDropdownOpen, setCampusDropdownOpen] = useState(false);
  const [loginDropdownOpen, setLoginDropdownOpen] = useState(false);

  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const [mobileDeptOpen, setMobileDeptOpen] = useState(false);
  const [mobileCampusOpen, setMobileCampusOpen] = useState(false);

  const departments = useMemo(() => initialDepartments, [initialDepartments]);

  const [student, setStudent] = useState<StudentSession | null>(null);
  const [staff, setStaff] = useState<StaffSession | null>(null);

  const aboutTimerRef = useRef<NodeJS.Timeout | null>(null);
  const deptTimerRef = useRef<NodeJS.Timeout | null>(null);
  const campusTimerRef = useRef<NodeJS.Timeout | null>(null);
  const loginDropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuCloseRef = useRef<HTMLButtonElement>(null);
  const lastProfileCheckRef = useRef<number>(0);

  const staffDashboardRoute = ROLE_ROUTE_MAP[staff?.role || ""] || "/staff/dashboard";

  useEffect(() => {
    setMounted(true);
  }, []);

  const isInternalWorkspace =
    (pathname.startsWith("/staff") && pathname !== "/staff/login") ||
    (pathname.startsWith("/admin") && pathname !== "/admin/login");

  // Sync Auth Sessions (avoid unnecessary 401 calls for guests on every public navigation)
  useEffect(() => {
    let isMounted = true;
    let activeController: AbortController | null = null;
    let timeoutId: number | null = null;

    const syncSessions = async (forceProfileCheck = false) => {
      const staffStored = localStorage.getItem("staff_session");
      if (staffStored) {
        try {
          if (isMounted) setStaff(JSON.parse(staffStored));
        } catch {
          if (isMounted) setStaff(null);
        }
      } else if (isMounted) {
        setStaff(null);
      }

      const studentStored = localStorage.getItem("student_session");
      if (studentStored) {
        try {
          if (isMounted) setStudent(JSON.parse(studentStored));
        } catch {
          if (isMounted) setStudent(null);
        }
      } else if (isMounted) {
        setStudent(null);
      }

      const isStudentRoute =
        pathname.startsWith("/dashboard") || pathname.startsWith("/student/profile");

      // Only hit /api/student/profile when there is an active client session,
      // on student account routes, or when explicitly triggered by storage sync.
      if (!studentStored && !isStudentRoute && !forceProfileCheck) {
        return;
      }

      const now = Date.now();
      if (!forceProfileCheck && now - lastProfileCheckRef.current < 60_000) {
        return;
      }
      lastProfileCheckRef.current = now;

      activeController?.abort();
      activeController = new AbortController();
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => activeController?.abort(), 5000);

      try {
        const res = await fetch("/api/student/profile", {
          cache: "no-store",
          signal: activeController.signal,
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.student && isMounted) {
            setStudent(data.student);
            localStorage.setItem("student_session", JSON.stringify(data.student));
          } else if (isMounted) {
            setStudent(null);
            localStorage.removeItem("student_session");
          }
        } else if (res.status === 401 && isMounted) {
          setStudent(null);
          localStorage.removeItem("student_session");
        }
      } catch {
        // Unauthenticated guest or aborted navigation request
      } finally {
        if (timeoutId !== null) {
          window.clearTimeout(timeoutId);
          timeoutId = null;
        }
      }
    };

    const handleStorage = () => {
      syncSessions(true);
    };

    syncSessions(false);
    window.addEventListener("storage", handleStorage);

    return () => {
      isMounted = false;
      activeController?.abort();
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      window.removeEventListener("storage", handleStorage);
    };
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (loginDropdownRef.current && !loginDropdownRef.current.contains(e.target as Node)) {
        setLoginDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = requestAnimationFrame(() => mobileMenuCloseRef.current?.focus());
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMobileMenu();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (mobileMenuButtonRef.current?.isConnected) mobileMenuButtonRef.current.focus();
    };
  }, [isMobileMenuOpen, closeMobileMenu]);

  useEffect(() => {
    closeMobileMenu();
    setLoginDropdownOpen(false);
  }, [pathname, closeMobileMenu]);

  useEffect(() => {
    return () => {
      if (aboutTimerRef.current) clearTimeout(aboutTimerRef.current);
      if (deptTimerRef.current) clearTimeout(deptTimerRef.current);
      if (campusTimerRef.current) clearTimeout(campusTimerRef.current);
    };
  }, []);

  if (isInternalWorkspace) return null;

  const campusLinks = [
    { name: "Student Help Desk", href: "/student-helpdesk", icon: GraduationCap, desc: "Syllabus, PYQs, mid-sem papers & timetable" },
    { name: "Academic Resources", href: "/resources", icon: BookOpen, desc: "Syllabus, circulars & repository" },
    { name: "Campus Life & Hostels", href: "/campus", icon: Compass, desc: "Hostels, mess schedules & athletic grounds" },
    { name: "Photo Gallery", href: "/gallery", icon: Images, desc: "Campus events, fests & memories" },
    { name: "Internal Committee (IC) & Women Safety Cell", href: "/anti-ragging", icon: ShieldAlert, desc: "Mandatory guidelines, squad & reporting" },
    { name: "Helpline & Public Desks", href: "/contact", icon: Phone, desc: "Emergency lines & guest inquiries" },
  ];

  const isActive = (path: string) => (path === "/" ? pathname === "/" : pathname.startsWith(path));

  const mobileMenuModal = isMobileMenuOpen && mounted
    ? createPortal(
      <div
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const focusable = event.currentTarget.querySelectorAll<HTMLElement>(
            'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])'
          );
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
        className="fixed inset-0 z-[100] flex flex-col bg-background/95 backdrop-blur-xl animate-in fade-in duration-200 pb-[env(safe-area-inset-bottom)]"
        style={{ height: "100dvh" }}
      >
        <div className="flex items-center justify-between px-4 sm:px-5 h-16 border-b border-border bg-card/60 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <Image src="/logo.png" width={32} height={32} className="h-8 w-8 shrink-0 object-contain" alt="GEC Kishanganj logo" />
            <div className="min-w-0">
              <span className="font-serif text-sm font-bold tracking-tight text-foreground block truncate">GEC KISHANGANJ</span>
              <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground block truncate">Institutional Navigation</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <button
              ref={mobileMenuCloseRef}
              onClick={closeMobileMenu}
              aria-label="Close navigation"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground hover:bg-muted transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 space-y-4">
          {student ? (
            <Link
              href="/dashboard"
              onClick={closeMobileMenu}
              className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-primary/30 bg-primary/5 text-foreground shadow-xs"
            >
              <div className="h-10 w-10 rounded-xl overflow-hidden bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                {student.profileImage ? (
                  <img
                    src={student.profileImage}
                    alt={student.fullName}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  student.fullName?.charAt(0) || <User className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold truncate">{student.fullName}</p>
                <p className="text-[10px] font-mono text-muted-foreground">Roll: {student.rollNo || student.regNo}</p>
              </div>
              <span className="text-xs font-bold text-primary flex items-center gap-1">
                Dashboard <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ) : staff ? (
            <Link
              href={staffDashboardRoute}
              onClick={closeMobileMenu}
              className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-primary/30 bg-primary/5 text-foreground shadow-xs"
            >
              <div className="h-10 w-10 rounded-xl overflow-hidden bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                {staff.effectivePhotoUrl || staff.profileImage || staff.avatarUrl ? (
                  <img
                    src={(staff.effectivePhotoUrl || staff.profileImage || staff.avatarUrl) as string}
                    alt={staff.fullName}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Briefcase className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold truncate">{staff.fullName}</p>
                <p className="text-[10px] font-mono text-muted-foreground">{staff.role}</p>
              </div>
              <span className="text-xs font-bold text-primary flex items-center gap-1">
                Workspace <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/student/login"
                onClick={closeMobileMenu}
                className="flex min-h-11 items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-primary text-xs font-bold text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
              >
                <User className="h-3.5 w-3.5 shrink-0" />
                <span>Student Portal</span>
              </Link>
              <Link
                href="/staff/login"
                onClick={closeMobileMenu}
                className="flex min-h-11 items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-border bg-card text-xs font-bold text-foreground hover:bg-muted/60 transition-colors shadow-xs"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>Staff Portal</span>
              </Link>
            </div>
          )}

          {/* Quick-Access Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/"
              onClick={closeMobileMenu}
              className={`flex min-h-11 items-center gap-2.5 p-3 rounded-xl border text-xs font-bold transition-colors ${
                pathname === "/" ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground"
              }`}
            >
              <Home className="h-4 w-4 shrink-0" />
              <span>Home</span>
            </Link>
            <Link
              href="/student-helpdesk"
              onClick={closeMobileMenu}
              className={`flex min-h-11 items-center gap-2.5 p-3 rounded-xl border text-xs font-bold transition-colors ${
                isActive("/student-helpdesk") ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground"
              }`}
            >
              <GraduationCap className="h-4 w-4 shrink-0" />
              <span>Help Desk</span>
            </Link>
            <Link
              href="/notices"
              onClick={closeMobileMenu}
              className={`flex min-h-11 items-center gap-2.5 p-3 rounded-xl border text-xs font-bold transition-colors ${
                isActive("/notices") ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground"
              }`}
            >
              <BellRing className="h-4 w-4 shrink-0" />
              <span>Notices</span>
            </Link>
            <Link
              href="/result"
              onClick={closeMobileMenu}
              className={`flex min-h-11 items-center gap-2.5 p-3 rounded-xl border text-xs font-bold transition-colors ${
                isActive("/result") || isActive("/results") ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground"
              }`}
            >
              <FileSpreadsheet className="h-4 w-4 shrink-0" />
              <span>Exam Results</span>
            </Link>
            <Link
              href="/admission-help"
              onClick={closeMobileMenu}
              className={`col-span-2 flex min-h-11 items-center justify-between gap-2.5 p-3 rounded-xl border text-xs font-bold transition-colors ${
                isActive("/admission-help") ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <FileCheck className="h-4 w-4 shrink-0 text-primary" />
                <span>Admissions &amp; Verification Help</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            </Link>
          </div>

          <Link
            href="/download"
            onClick={closeMobileMenu}
            className={`flex min-h-11 items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
              isActive("/download")
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border bg-card text-foreground hover:border-primary/30 hover:bg-muted/60"
            }`}
          >
            <Smartphone className="h-4 w-4 text-primary shrink-0" />
            <span className="flex-1">GECK Android App</span>
            <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
          </Link>

          {/* About Us Accordion (Mobile) */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => setMobileAboutOpen(!mobileAboutOpen)}
              className="w-full min-h-11 flex items-center justify-between p-3.5 text-xs font-bold text-foreground cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Info className="h-4 w-4 text-primary" />
                <span>About Us</span>
              </div>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${mobileAboutOpen ? "rotate-180" : ""}`} />
            </button>

            {mobileAboutOpen && (
              <div className="border-t border-border px-2 py-1.5 space-y-1 bg-muted/20">
                {ABOUT_LINKS.map((link) => {
                  const Icon = getAboutIcon(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={closeMobileMenu}
                      className="flex min-h-11 items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs hover:bg-muted/60 text-foreground transition-colors"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
                        <span className="truncate">{link.name}</span>
                      </span>
                      <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground opacity-60" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Academic Departments (Mobile) */}
          {departments.length > 0 && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
              <button
                type="button"
                onClick={() => setMobileDeptOpen(!mobileDeptOpen)}
                className="w-full min-h-11 flex items-center justify-between p-3.5 text-xs font-bold text-foreground cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Building2 className="h-4 w-4 text-primary" />
                  <span>Academic Departments ({departments.length})</span>
                </div>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${mobileDeptOpen ? "rotate-180" : ""}`} />
              </button>

              {mobileDeptOpen && (
                <div className="border-t border-border px-2 py-1.5 space-y-1 bg-muted/20">
                  {departments.map((dept) => {
                    const Icon = getDeptIcon(dept.code);
                    return (
                      <Link
                        key={dept.href}
                        href={dept.href}
                        onClick={closeMobileMenu}
                        className="flex min-h-11 items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs hover:bg-muted/60 text-foreground transition-colors"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
                          <span className="min-w-0 truncate">{dept.name}</span>
                        </span>
                        <span className="font-mono text-[9px] bg-background px-1.5 py-0.5 rounded border border-border font-bold text-muted-foreground shrink-0">
                          {dept.code}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Campus Services Dropdown (Mobile) */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => setMobileCampusOpen(!mobileCampusOpen)}
              className="w-full min-h-11 flex items-center justify-between p-3.5 text-xs font-bold text-foreground cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Compass className="h-4 w-4 text-primary" />
                <span>Campus Services &amp; Portals</span>
              </div>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${mobileCampusOpen ? "rotate-180" : ""}`} />
            </button>

            {mobileCampusOpen && (
              <div className="border-t border-border px-2 py-1.5 space-y-1 bg-muted/20">
                {campusLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className="flex min-h-11 items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs hover:bg-muted/60 text-foreground transition-colors"
                  >
                    <span>{item.name}</span>
                    <ExternalLink className="h-3 w-3 text-muted-foreground opacity-60 shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>,
      document.body
    )
    : null;

  return (
    <>
      <nav className="site-navbar sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-16 sm:h-[4.25rem] max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 xl:px-10">
          
          {/* Institutional Brand */}
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group min-w-0 shrink">
            <div id="nav-logo-target" className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105">
              <Image src="/logo.png" width={36} height={36} className="h-8 w-8 sm:h-9 sm:w-9 object-contain" alt="GEC Kishanganj logo" priority />
            </div>

            <div className="flex flex-col min-w-0">
              <span className="font-serif text-[13px] sm:text-base font-extrabold tracking-tight text-foreground leading-tight truncate">
                GEC KISHANGANJ
              </span>
              <span className="text-[9px] font-mono font-semibold text-muted-foreground uppercase tracking-[.12em] hidden xl:block">
                Dept. of Science, Tech &amp;<br /> Tech Education, Govt. of Bihar
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            <Link
              href="/"
              className={`px-2.5 xl:px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${
                isActive("/") ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
              }`}
            >
              Home
            </Link>

            {/* About Us Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => {
                if (aboutTimerRef.current) clearTimeout(aboutTimerRef.current);
                setAboutDropdownOpen(true);
              }}
              onMouseLeave={() => {
                aboutTimerRef.current = setTimeout(() => setAboutDropdownOpen(false), 120);
              }}
            >
              <button
                type="button"
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                  isActive("/about") ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
                <span>About Us</span>
                <ChevronDown className="h-3 w-3" />
              </button>

              {aboutDropdownOpen && (
                <div className="absolute left-0 top-full pt-1.5 w-64 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="rounded-2xl border border-border bg-card p-1.5 shadow-xl max-h-96 overflow-y-auto">
                    {ABOUT_LINKS.map((item) => {
                      const Icon = getAboutIcon(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setAboutDropdownOpen(false)}
                          className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs transition-colors ${
                            pathname === item.href
                              ? "bg-primary/10 text-primary font-semibold"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
                            <span className="truncate">{item.name}</span>
                          </span>
                          <span className="text-xs opacity-60 shrink-0">»</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/notices"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${
                isActive("/notices") ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
              }`}
            >
              <BellRing className="h-3.5 w-3.5 text-primary" />
              <span>Notices</span>
            </Link>

            <Link
              href="/result"
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${
                isActive("/result") ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
              }`}
            >
              Results
            </Link>

            <Link
              href="/admission-help"
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${
                isActive("/admission-help") ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
              }`}
            >
              Admissions
            </Link>

            {/* Department Dropdown */}
            {departments.length > 0 && (
              <div
                className="relative"
                onMouseEnter={() => {
                  if (deptTimerRef.current) clearTimeout(deptTimerRef.current);
                  setDeptDropdownOpen(true);
                }}
                onMouseLeave={() => {
                  deptTimerRef.current = setTimeout(() => setDeptDropdownOpen(false), 120);
                }}
              >
                <button
                  type="button"
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                    isActive("/departments") ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  }`}
                >
                  <span>Departments</span>
                  <ChevronDown className="h-3 w-3" />
                </button>

                {deptDropdownOpen && (
                  <div className="absolute left-0 top-full pt-1.5 w-64 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="rounded-2xl border border-border bg-card p-1.5 shadow-xl max-h-80 overflow-y-auto">
                      {departments.map((dept) => {
                        const Icon = getDeptIcon(dept.code);
                        return (
                          <Link
                            key={dept.href}
                            href={dept.href}
                            onClick={() => setDeptDropdownOpen(false)}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
                              <span className="font-medium truncate">{dept.name}</span>
                            </span>
                            <span className="font-mono text-[9px] font-bold bg-muted px-1.5 py-0.5 rounded border border-border text-foreground shrink-0">
                              {dept.code}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Campus Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => {
                if (campusTimerRef.current) clearTimeout(campusTimerRef.current);
                setCampusDropdownOpen(true);
              }}
              onMouseLeave={() => {
                campusTimerRef.current = setTimeout(() => setCampusDropdownOpen(false), 120);
              }}
            >
              <button
                type="button"
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-muted/60 cursor-pointer transition-colors ${
                  isActive("/student-helpdesk") || isActive("/resources") || isActive("/campus") || isActive("/anti-ragging") || isActive("/contact") ? "text-primary" : ""
                }`}
              >
                <span>Services</span>
                <ChevronDown className="h-3 w-3" />
              </button>

              {campusDropdownOpen && (
                <div className="absolute left-0 top-full pt-1.5 w-72 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="rounded-2xl border border-border bg-card p-2 shadow-xl space-y-0.5">
                    {campusLinks.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setCampusDropdownOpen(false)}
                        className="flex items-start gap-3 p-2.5 rounded-xl text-xs hover:bg-muted/60 transition-colors"
                      >
                        <item.icon className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                        <div>
                          <p className="font-bold text-foreground">{item.name}</p>
                          <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/contact"
              aria-label="Campus Helplines"
              className="hidden min-[400px]:flex lg:hidden items-center justify-center h-11 w-11 rounded-xl border border-border bg-card text-foreground"
            >
              <Phone className="h-4 w-4 text-primary" />
            </Link>

            <Link
              href="/notices"
              aria-label="Campus Notices"
              className="flex lg:hidden items-center justify-center h-11 w-11 rounded-xl border border-border bg-card text-foreground relative"
            >
              <BellRing className="h-4 w-4 text-primary" />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
            </Link>

            <Link
              href="/result"
              aria-label="Exam Results"
              className="hidden min-[360px]:flex lg:hidden items-center justify-center h-11 w-11 rounded-xl border border-border bg-card text-foreground"
            >
              <FileSpreadsheet className="h-4 w-4 text-primary" />
            </Link>

            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/download"
                title="Get GECK Android App"
                aria-label="Download GECK Android App"
                className={`hidden md:inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 hover:-translate-y-px active:scale-95 ${
                  isActive("/download")
                    ? "border-primary bg-primary/10 text-primary shadow-xs"
                    : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:bg-accent hover:text-primary"
                }`}
              >
                <Smartphone className="h-4 w-4" />
              </Link>
              {student ? (
                <Link
                  href="/dashboard"
                  className="flex min-h-9 items-center gap-2 rounded-full border border-primary/30 bg-primary/5 pl-1.5 pr-3.5 py-1 text-xs font-bold text-primary hover:bg-primary/10 transition-colors"
                >
                  {student.profileImage ? (
                    <img
                      src={student.profileImage}
                      alt={student.fullName}
                      loading="lazy"
                      decoding="async"
                      className="h-6 w-6 rounded-full object-cover border border-primary/25 shrink-0"
                    />
                  ) : (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 shrink-0">
                      <User className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <span className="truncate max-w-[100px]">{student.fullName.split(" ")[0]}</span>
                </Link>
              ) : staff ? (
                <Link
                  href={staffDashboardRoute}
                  className="flex min-h-9 items-center gap-2 rounded-full border border-primary/30 bg-primary/10 pl-1.5 pr-3.5 py-1 text-xs font-bold text-primary hover:bg-primary/15 transition-colors"
                >
                  {staff.effectivePhotoUrl || staff.profileImage || staff.avatarUrl ? (
                    <img
                      src={(staff.effectivePhotoUrl || staff.profileImage || staff.avatarUrl) as string}
                      alt={staff.fullName}
                      loading="lazy"
                      decoding="async"
                      className="h-6 w-6 rounded-full object-cover border border-primary/25 shrink-0"
                    />
                  ) : (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 shrink-0">
                      <Briefcase className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <span className="truncate max-w-[100px]">{staff.fullName.split(" ")[0]}</span>
                </Link>
              ) : (
                <div className="relative" ref={loginDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setLoginDropdownOpen(!loginDropdownOpen)}
                    className="flex min-h-9 items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground hover:opacity-90 transition cursor-pointer shadow-xs"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Login</span>
                    <ChevronDown className="h-3 w-3" />
                  </button>

                  {loginDropdownOpen && (
                    <div className="absolute right-0 mt-1.5 w-48 rounded-2xl border border-border bg-card p-1.5 shadow-xl z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                      <Link
                        href="/student/login"
                        onClick={() => setLoginDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold hover:bg-muted/60 text-foreground transition-colors"
                      >
                        <User className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>Student Login</span>
                      </Link>
                      <Link
                        href="/staff/login"
                        onClick={() => setLoginDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold hover:bg-muted/60 text-foreground transition-colors"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>Staff Login</span>
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <ThemeToggle />
            </div>

            {/* Mobile Drawer Trigger */}
            <button
              ref={mobileMenuButtonRef}
              onClick={toggleMobileMenu}
              aria-label="Toggle navigation drawer"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
              className="flex lg:hidden h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground cursor-pointer hover:bg-muted/60 transition"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>

        </div>
      </nav>

      {mobileMenuModal}
    </>
  );
};

export default Navbar;