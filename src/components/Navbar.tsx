"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUIStore } from "@/store/useUIStore";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  GraduationCap,
  Menu,
  X,
  ChevronDown,
  Building2,
  BellRing,
  Phone,
  BookOpen,
  FileSpreadsheet,
  Image as GalleryIcon,
  Compass,
  Code2,
  FileCheck,
  User,
  ChevronRight,
  Briefcase,
  Layers,
  ShieldCheck,
  LogIn,
} from "lucide-react";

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

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useUIStore();

  const [mounted, setMounted] = useState(false);
  const [deptDropdownOpen, setDeptDropdownOpen] = useState(false);
  const [campusDropdownOpen, setCampusDropdownOpen] = useState(false);
  const [loginDropdownOpen, setLoginDropdownOpen] = useState(false);
  const [mobileDeptOpen, setMobileDeptOpen] = useState(false);
  const [mobileCampusOpen, setMobileCampusOpen] = useState(false);

  const [student, setStudent] = useState<StudentSession | null>(null);
  const [staff, setStaff] = useState<StaffSession | null>(null);

  const deptTimerRef = useRef<NodeJS.Timeout | null>(null);
  const campusTimerRef = useRef<NodeJS.Timeout | null>(null);
  const loginDropdownRef = useRef<HTMLDivElement>(null);

  const staffDashboardRoute = ROLE_ROUTE_MAP[staff?.role || ""] || "/staff/dashboard";

  // Mount check for hydration safety
  useEffect(() => {
    setMounted(true);
  }, []);

  const isInternalWorkspace =
    (pathname.startsWith("/staff") && pathname !== "/staff/login") ||
    (pathname.startsWith("/admin") && pathname !== "/admin/login");

  if (isInternalWorkspace) {
    return null;
  }

  const loginDestination = `/student/login?from=${encodeURIComponent(pathname || "/")}`;

  useEffect(() => {
    let isMounted = true;
    const syncSessions = async () => {
      const staffStored = localStorage.getItem("staff_session");
      if (staffStored) {
        try {
          if (isMounted) setStaff(JSON.parse(staffStored));
        } catch {
          if (isMounted) setStaff(null);
        }
      } else {
        if (isMounted) setStaff(null);
      }

      const studentStored = localStorage.getItem("student_session");
      if (studentStored) {
        try {
          if (isMounted) setStudent(JSON.parse(studentStored));
        } catch {
          if (isMounted) setStudent(null);
        }
      }

      try {
        const res = await fetch("/api/student/profile", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.student && isMounted) {
            setStudent(data.student);
            localStorage.setItem("student_session", JSON.stringify(data.student));
          } else if (isMounted) {
            setStudent(null);
            localStorage.removeItem("student_session");
          }
        } else if (res.status === 401 || res.status === 403) {
          if (isMounted) {
            setStudent(null);
            localStorage.removeItem("student_session");
          }
        }
      } catch {
        // Fallback for unauthenticated visitors
      }
    };

    syncSessions();
    window.addEventListener("storage", syncSessions);
    return () => {
      isMounted = false;
      window.removeEventListener("storage", syncSessions);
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
    if (isMobileMenuOpen) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
  }, [isMobileMenuOpen]);

  useEffect(() => {
    closeMobileMenu();
    setLoginDropdownOpen(false);
  }, [pathname, closeMobileMenu]);

  const departments = [
    { name: "Computer Science & Engg.", code: "CSE", href: "/departments/cse" },
    { name: "AI & Machine Learning", code: "AIML", href: "/departments/aiml" },
    { name: "Electronics & Comm. Engg.", code: "ECE", href: "/departments/ece" },
    { name: "Electrical Engineering", code: "EE", href: "/departments/ee" },
    { name: "Mechanical Engineering", code: "MECH", href: "/departments/mech" },
    { name: "Civil Engineering", code: "CIVIL", href: "/departments/civil" },
  ];

  const campusLinks = [
    { name: "Examination Results", href: "/results", icon: FileSpreadsheet, desc: "Semester marksheets & grade cards" },
    { name: "Academic Resources", href: "/resources", icon: BookOpen, desc: "Syllabus, circulars & lecture notes" },
    { name: "Campus Life & Clubs", href: "/campus", icon: Compass, desc: "Hostels, clubs, and sports utilities" },
    { name: "Campus Gallery", href: "/gallery", icon: GalleryIcon, desc: "Labs, workshops & campus architecture" },
    { name: "Portal Credits", href: "/developer", icon: Code2, desc: "Engineering & software credits" },
  ];

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  };

  // Prevent SSR/Client HTML layout mismatch during initial mount check
  if (!mounted) {
    return (
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/85 h-16" />
    );
  }

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/85 backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          
          <Link
            href="/"
            className="flex items-center gap-3 group shrink-0 focus-visible:outline-none"
            onClick={closeMobileMenu}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm sm:text-base font-black tracking-tight text-foreground leading-tight">
                Government
              </span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
                Engineering College
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5">
            <Link
              href="/"
              className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                isActive("/")
                  ? "bg-secondary text-primary font-bold shadow-xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              Home
            </Link>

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
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isActive("/departments")
                    ? "bg-secondary text-primary font-bold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Departments</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    deptDropdownOpen ? "rotate-180 text-primary" : ""
                  }`}
                />
              </button>

              {deptDropdownOpen && (
                <div className="absolute left-0 top-full pt-2 w-72 z-50 animate-in fade-in duration-150">
                  <div className="rounded-2xl border border-border bg-popover text-popover-foreground p-2 shadow-xl backdrop-blur-md">
                    <Link
                      href="/departments"
                      onClick={() => setDeptDropdownOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-primary bg-secondary hover:bg-muted mb-1.5 transition-colors"
                    >
                      <span className="flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5" />
                        All Academic Programs
                      </span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>

                    <div className="space-y-0.5">
                      {departments.map((dept) => (
                        <Link
                          key={dept.href}
                          href={dept.href}
                          onClick={() => setDeptDropdownOpen(false)}
                          className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs transition-colors ${
                            pathname === dept.href
                              ? "bg-secondary text-primary font-bold"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted"
                          }`}
                        >
                          <span className="truncate pr-2">{dept.name}</span>
                          <span className="font-mono text-[10px] bg-background px-1.5 py-0.5 rounded border border-border text-foreground font-semibold">
                            {dept.code}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/notices"
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                isActive("/notices")
                  ? "bg-secondary text-primary font-bold"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <BellRing className="h-3.5 w-3.5" />
              <span>Notices</span>
            </Link>

            <Link
              href="/admission-help"
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                isActive("/admission-help")
                  ? "bg-secondary text-primary font-bold"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <FileCheck className="h-3.5 w-3.5" />
              <span>Admissions</span>
            </Link>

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
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isActive("/campus") || isActive("/results") || isActive("/resources") || isActive("/gallery")
                    ? "bg-secondary text-primary font-bold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Campus Hub</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    campusDropdownOpen ? "rotate-180 text-primary" : ""
                  }`}
                />
              </button>

              {campusDropdownOpen && (
                <div className="absolute left-0 top-full pt-2 w-80 z-50 animate-in fade-in duration-150">
                  <div className="rounded-2xl border border-border bg-popover text-popover-foreground p-2 shadow-xl backdrop-blur-md space-y-1">
                    {campusLinks.map((item) => {
                      const Icon = item.icon;
                      const activeItem = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setCampusDropdownOpen(false)}
                          className={`flex items-start gap-3 rounded-xl p-2.5 text-xs transition-colors ${
                            activeItem
                              ? "bg-secondary text-primary font-semibold"
                              : "hover:bg-muted text-foreground"
                          }`}
                        >
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 mt-0.5 transition-colors ${
                              activeItem
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-primary"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <span className="font-semibold block truncate">{item.name}</span>
                            <span className="text-[11px] text-muted-foreground leading-tight line-clamp-1">
                              {item.desc}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>

          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            
            {student ? (
              <Link
                href="/student/profile"
                className="flex items-center gap-2.5 rounded-2xl border border-primary bg-secondary text-primary p-1.5 pr-3.5 font-bold transition-colors"
                title="Open Student Dashboard"
              >
                <div className="relative h-7 w-7 rounded-xl overflow-hidden bg-background border border-border flex items-center justify-center text-xs shrink-0 font-bold uppercase">
                  {student.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={student.profileImage} alt={student.fullName} className="h-full w-full object-cover" />
                  ) : (
                    student.fullName?.charAt(0) || <User className="h-4 w-4" />
                  )}
                  <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-background animate-pulse" />
                </div>
                <div className="text-left leading-tight max-w-[110px]">
                  <span className="block text-xs font-bold truncate">{student.fullName.split(" ")[0]}</span>
                  <span className="block text-[10px] font-mono text-muted-foreground truncate">{student.rollNo || student.regNo}</span>
                </div>
              </Link>
            ) : staff ? (
              <Link
                href={staffDashboardRoute}
                className="flex items-center gap-2.5 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 p-1.5 pr-3.5 font-bold transition-colors"
                title="Open Staff Workspace"
              >
                <div className="relative h-7 w-7 rounded-xl overflow-hidden bg-background border border-indigo-500/20 flex items-center justify-center text-xs shrink-0 font-bold uppercase">
                  {staff.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={staff.profileImage} alt={staff.fullName} className="h-full w-full object-cover" />
                  ) : (
                    staff.fullName?.charAt(0) || <Briefcase className="h-4 w-4" />
                  )}
                  <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-background animate-pulse" />
                </div>
                <div className="text-left leading-tight max-w-[110px]">
                  <span className="block text-xs font-bold truncate">{staff.fullName.split(" ")[0]}</span>
                  <span className="block text-[10px] font-mono text-muted-foreground truncate">{staff.role}</span>
                </div>
              </Link>
            ) : (
              <div className="relative" ref={loginDropdownRef}>
                <button
                  type="button"
                  onClick={() => setLoginDropdownOpen(!loginDropdownOpen)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-xs font-bold text-primary-foreground shadow-xs hover:opacity-95 transition cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Portal Login</span>
                  <ChevronDown className={`h-3 w-3 transition-transform ${loginDropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {loginDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-border bg-card shadow-xl p-1.5 z-50 animate-in fade-in duration-150">
                    <Link
                      href="/student/login"
                      onClick={() => setLoginDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-foreground hover:bg-muted transition"
                    >
                      <GraduationCap className="h-4 w-4 text-indigo-600" />
                      <span>Student Login</span>
                    </Link>

                    <Link
                      href="/staff/login"
                      onClick={() => setLoginDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-foreground hover:bg-muted transition"
                    >
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      <span>Staff Login</span>
                    </Link>
                  </div>
                )}
              </div>
            )}

            <Link
              href="/contact"
              className={`hidden md:inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold transition-colors ${
                pathname === "/contact" ? "border-primary bg-secondary text-primary" : "text-foreground hover:bg-muted"
              }`}
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Helpdesk</span>
            </Link>

            <div className="pl-1 border-l border-border">
              <ThemeToggle />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:hidden">
            <ThemeToggle />
            <button
              onClick={toggleMobileMenu}
              aria-label="Toggle Menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 top-16 z-50 bg-background/95 backdrop-blur-xl overflow-y-auto px-4 py-6 flex flex-col justify-between sm:hidden animate-in fade-in duration-200">
          <div className="space-y-4">
            {student ? (
              <Link
                href="/student/profile"
                onClick={closeMobileMenu}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-border bg-card"
              >
                <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-secondary border border-border flex items-center justify-center text-sm font-bold text-foreground shrink-0 uppercase">
                  {student.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={student.profileImage} alt={student.fullName} className="h-full w-full object-cover" />
                  ) : (
                    student.fullName?.charAt(0) || <User className="h-5 w-5" />
                  )}
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-card animate-pulse" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground truncate">{student.fullName}</span>
                    <span className="rounded-md bg-secondary text-primary px-1.5 py-0.5 text-[9px] font-bold">Active</span>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                    Roll: {student.rollNo || student.regNo}
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              </Link>
            ) : staff ? (
              <Link
                href={staffDashboardRoute}
                onClick={closeMobileMenu}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-600"
              >
                <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-background border border-indigo-500/20 flex items-center justify-center text-sm font-bold shrink-0 uppercase">
                  {staff.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={staff.profileImage} alt={staff.fullName} className="h-full w-full object-cover" />
                  ) : (
                    staff.fullName?.charAt(0) || <Briefcase className="h-5 w-5" />
                  )}
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-card animate-pulse" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold truncate">{staff.fullName}</span>
                    <span className="rounded-md bg-indigo-500/20 px-1.5 py-0.5 text-[9px] font-bold">{staff.role}</span>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground block mt-0.5 truncate">
                    Staff Workspace
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0" />
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/student/login"
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-primary text-xs font-bold text-primary-foreground shadow-xs"
                >
                  <GraduationCap className="h-4 w-4" />
                  <span>Student Login</span>
                </Link>
                <Link
                  href="/staff/login"
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center gap-2 py-3 rounded-2xl border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Staff Login</span>
                </Link>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/"
                onClick={closeMobileMenu}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-colors ${
                  pathname === "/" ? "border-primary bg-secondary text-primary" : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                Home
              </Link>

              <Link
                href="/notices"
                onClick={closeMobileMenu}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-colors ${
                  isActive("/notices") ? "border-primary bg-secondary text-primary" : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                <BellRing className="h-3.5 w-3.5" />
                Notices
              </Link>

              <Link
                href="/admission-help"
                onClick={closeMobileMenu}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-colors ${
                  isActive("/admission-help") ? "border-primary bg-secondary text-primary" : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                <FileCheck className="h-3.5 w-3.5" />
                Admissions
              </Link>

              <Link
                href="/results"
                onClick={closeMobileMenu}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-colors ${
                  isActive("/results") ? "border-primary bg-secondary text-primary" : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Results
              </Link>
            </div>

            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileDeptOpen(!mobileDeptOpen)}
                className="w-full flex items-center justify-between p-3.5 text-xs font-bold text-foreground cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-primary" />
                  <span>Academic Departments (6)</span>
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${mobileDeptOpen ? "rotate-180" : ""}`} />
              </button>

              {mobileDeptOpen && (
                <div className="border-t border-border px-3 py-2 space-y-1 bg-muted/40">
                  <Link href="/departments" onClick={closeMobileMenu} className="block py-2 text-xs font-bold text-primary border-b border-border">
                    All Engineering Curriculums →
                  </Link>
                  {departments.map((dept) => (
                    <Link
                      key={dept.href}
                      href={dept.href}
                      onClick={closeMobileMenu}
                      className={`flex items-center justify-between py-2 text-xs transition-colors ${
                        pathname === dept.href ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span>{dept.name}</span>
                      <span className="font-mono text-[10px] bg-background px-1.5 py-0.5 rounded border border-border text-foreground font-semibold">
                        {dept.code}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileCampusOpen(!mobileCampusOpen)}
                className="w-full flex items-center justify-between p-3.5 text-xs font-bold text-foreground cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-primary" />
                  <span>Campus Facilities & Services</span>
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${mobileCampusOpen ? "rotate-180" : ""}`} />
              </button>

              {mobileCampusOpen && (
                <div className="border-t border-border px-3 py-2 space-y-1 bg-muted/40">
                  {campusLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={closeMobileMenu}
                        className={`flex items-center gap-2.5 py-2 text-xs transition-colors ${
                          pathname === item.href ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-border grid grid-cols-2 gap-2 mt-6">
            <Link
              href="/contact"
              onClick={closeMobileMenu}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted col-span-2"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Helplines & Support</span>
            </Link>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;