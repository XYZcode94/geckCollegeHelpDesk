"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUIStore } from "@/store/useUIStore";
import { ThemeToggle } from "@/components/ThemeToggle";
import Image from "next/image";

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
  ChevronRight,
  Briefcase,
  Layers,
  ShieldCheck,
  LogIn,
  Home,
  ExternalLink,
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

  useEffect(() => {
    setMounted(true);
  }, []);

  const isInternalWorkspace =
    (pathname.startsWith("/staff") && pathname !== "/staff/login") ||
    (pathname.startsWith("/admin") && pathname !== "/admin/login");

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
        } else if (isMounted) {
          setStudent(null);
          localStorage.removeItem("student_session");
        }
      } catch {
        // Unauthenticated guest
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
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [isMobileMenuOpen]);

  useEffect(() => {
    closeMobileMenu();
    setLoginDropdownOpen(false);
  }, [pathname, closeMobileMenu]);

  if (isInternalWorkspace) return null;

  const departments = [
    { name: "Computer Science & Engg.", code: "CSE", href: "/departments/cse" },
    { name: "AI & Machine Learning", code: "AIML", href: "/departments/aiml" },
    { name: "Electronics & Comm. Engg.", code: "ECE", href: "/departments/ece" },
    { name: "Electrical Engineering", code: "EE", href: "/departments/ee" },
    { name: "Mechanical Engineering", code: "MECH", href: "/departments/mech" },
    { name: "Civil Engineering", code: "CIVIL", href: "/departments/civil" },
  ];

  const campusLinks = [
    { name: "Academic Resources", href: "/resources", icon: BookOpen, desc: "Syllabus, circulars & repository" },
    { name: "Campus Life & Hostels", href: "/campus", icon: Compass, desc: "Hostels, mess schedules & athletic grounds" },
    { name: "Helpline & Anti-Ragging", href: "/contact", icon: Phone, desc: "Emergency lines & escalation desk" },
  ];

  const isActive = (path: string) => (path === "/" ? pathname === "/" : pathname.startsWith(path));

  if (!mounted) {
    return <div className="w-full border-b border-border bg-background/95 h-16 sm:h-[4.25rem]" />;
  }

  const mobileMenuModal = isMobileMenuOpen && mounted
    ? createPortal(
      <div className="fixed inset-0 z-[100] flex flex-col bg-background/95 backdrop-blur-xl animate-in fade-in duration-200" style={{ height: "100dvh" }}>
        <div className="flex items-center justify-between px-4 h-16 border-b border-border bg-card/50">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-card border border-border p-1">
              <Image src="/logo.png" width={28} height={28} className="h-7 w-7 object-contain" alt="GEC Kishanganj logo" />
            </div>
            <div>
              <span className="text-xs font-black tracking-tight text-foreground block">GEC KISHANGANJ</span>
              <span className="text-[9px] uppercase tracking-widest text-muted-foreground block">Navigation Portal</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button onClick={closeMobileMenu} aria-label="Close navigation" className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted text-foreground cursor-pointer">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
          {student ? (
            <Link href="/student/profile" onClick={closeMobileMenu} className="flex items-center gap-3 p-3 rounded-xl border border-primary/30 bg-primary/5 text-foreground">
              <div className="h-10 w-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                {student.fullName?.charAt(0) || <User className="h-4 w-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold truncate">{student.fullName}</p>
                <p className="text-[10px] font-mono text-muted-foreground">Roll: {student.rollNo || student.regNo}</p>
              </div>
              <span className="text-xs font-semibold text-primary">Profile →</span>
            </Link>
          ) : staff ? (
            <Link href={staffDashboardRoute} onClick={closeMobileMenu} className="flex items-center gap-3 p-3 rounded-xl border border-indigo-500/30 bg-indigo-500/5 text-foreground">
              <div className="h-10 w-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                <Briefcase className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold truncate">{staff.fullName}</p>
                <p className="text-[10px] font-mono text-muted-foreground">{staff.role}</p>
              </div>
              <span className="text-xs font-semibold text-indigo-600">Workspace →</span>
            </Link>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link href="/student/login" onClick={closeMobileMenu} className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-xs font-bold text-primary-foreground shadow-xs">
                <Image src="/logo.png" width={16} height={16} className="h-4 w-4 object-contain brightness-0 invert" alt="Student portal" />
                <span>Student Portal</span>
              </Link>
              <Link href="/staff/login" onClick={closeMobileMenu} className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Staff Portal</span>
              </Link>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Link href="/" onClick={closeMobileMenu} className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-bold transition-colors ${pathname === "/" ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground"}`}>
              <Home className="h-4 w-4" />
              <span>Home</span>
            </Link>
            <Link href="/notices" onClick={closeMobileMenu} className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-bold transition-colors ${isActive("/notices") ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground"}`}>
              <BellRing className="h-4 w-4" />
              <span>Notices</span>
            </Link>
            <Link href="/results" onClick={closeMobileMenu} className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-bold transition-colors ${isActive("/results") ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground"}`}>
              <FileSpreadsheet className="h-4 w-4" />
              <span>Exam Results</span>
            </Link>
            <Link href="/admission-help" onClick={closeMobileMenu} className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-bold transition-colors ${isActive("/admission-help") ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground"}`}>
              <FileCheck className="h-4 w-4" />
              <span>Admissions</span>
            </Link>
          </div>

          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <button type="button" onClick={() => setMobileDeptOpen(!mobileDeptOpen)} className="w-full flex items-center justify-between p-3 text-xs font-bold text-foreground cursor-pointer">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" />
                <span>Academic Departments (6)</span>
              </div>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${mobileDeptOpen ? "rotate-180" : ""}`} />
            </button>

            {mobileDeptOpen && (
              <div className="border-t border-border px-2 py-1.5 space-y-1 bg-muted/30">
                {departments.map((dept) => (
                  <Link key={dept.href} href={dept.href} onClick={closeMobileMenu} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs hover:bg-muted text-foreground">
                    <span>{dept.name}</span>
                    <span className="font-mono text-[9px] bg-background px-1 py-0.5 rounded border border-border font-semibold">{dept.code}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <button type="button" onClick={() => setMobileCampusOpen(!mobileCampusOpen)} className="w-full flex items-center justify-between p-3 text-xs font-bold text-foreground cursor-pointer">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-primary" />
                <span>Campus Services & Portals</span>
              </div>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${mobileCampusOpen ? "rotate-180" : ""}`} />
            </button>

            {mobileCampusOpen && (
              <div className="border-t border-border px-2 py-1.5 space-y-1 bg-muted/30">
                {campusLinks.map((item) => (
                  <Link key={item.href} href={item.href} onClick={closeMobileMenu} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs hover:bg-muted text-foreground">
                    <span>{item.name}</span>
                    <ExternalLink className="h-3 w-3 text-muted-foreground opacity-60" />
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
      <nav className="site-navbar w-full border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 sm:h-[4.25rem] max-w-7xl items-center justify-between px-4 sm:px-7 lg:px-10">
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-card border border-border p-1 shadow-xs transition-transform duration-300 group-hover:rotate-3 group-hover:scale-105">
              <Image src="/logo.png" width={32} height={32} className="h-8 w-8 object-contain" alt="GEC Kishanganj logo" priority />
            </div>

            <div className="flex flex-col">
              <span className="text-[13px] sm:text-sm font-black tracking-tight text-foreground leading-tight">
                GEC KISHANGANJ
              </span>
              <span className="text-[9px] font-semibold text-muted-foreground uppercase tracking-[.13em] hidden sm:block">
                (Dept. Of Science, Technology & Technical Education, Govt. Of Bihar)
              </span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-1.5">
            <Link href="/" className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${isActive("/") ? "bg-primary/10 text-primary font-bold" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
              Home
            </Link>

            <Link href="/notices" className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${isActive("/notices") ? "bg-primary/10 text-primary font-bold" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
              <BellRing className="h-3.5 w-3.5 text-amber-500" />
              <span>Notices</span>
            </Link>

            <Link href="/results" className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${isActive("/results") ? "bg-primary/10 text-primary font-bold" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
              Results
            </Link>

            <Link href="/admission-help" className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${isActive("/admission-help") ? "bg-primary/10 text-primary font-bold" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
              Admissions
            </Link>

            <div className="relative" onMouseEnter={() => { if (deptTimerRef.current) clearTimeout(deptTimerRef.current); setDeptDropdownOpen(true); }} onMouseLeave={() => { deptTimerRef.current = setTimeout(() => setDeptDropdownOpen(false), 120); }}>
              <button type="button" className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${isActive("/departments") ? "bg-primary/10 text-primary font-bold" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
                <span>Departments</span>
                <ChevronDown className="h-3 w-3" />
              </button>

              {deptDropdownOpen && (
                <div className="nav-dropdown absolute left-0 top-full pt-1.5 w-64 z-50">
                  <div className="rounded-xl border border-border bg-card p-1.5 shadow-xl">
                    {departments.map((dept) => (
                      <Link key={dept.href} href={dept.href} onClick={() => setDeptDropdownOpen(false)} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted">
                        <span>{dept.name}</span>
                        <span className="font-mono text-[9px] bg-muted px-1.5 py-0.5 rounded border border-border">{dept.code}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative" onMouseEnter={() => { if (campusTimerRef.current) clearTimeout(campusTimerRef.current); setCampusDropdownOpen(true); }} onMouseLeave={() => { campusTimerRef.current = setTimeout(() => setCampusDropdownOpen(false), 120); }}>
              <button type="button" className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer">
                <span>Campus Life</span>
                <ChevronDown className="h-3 w-3" />
              </button>

              {campusDropdownOpen && (
                <div className="nav-dropdown absolute left-0 top-full pt-1.5 w-72 z-50">
                  <div className="rounded-xl border border-border bg-card p-1.5 shadow-xl space-y-0.5">
                    {campusLinks.map((item) => (
                      <Link key={item.href} href={item.href} onClick={() => setCampusDropdownOpen(false)} className="flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-xs hover:bg-muted">
                        <item.icon className="h-4 w-4 text-primary mt-0.5" />
                        <div>
                          <p className="font-semibold text-foreground">{item.name}</p>
                          <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link href="/notices" aria-label="Campus Notices" className="flex lg:hidden items-center justify-center h-8 w-8 rounded-lg border border-border bg-muted/50 text-foreground relative">
              <BellRing className="h-4 w-4 text-amber-500" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-background" />
            </Link>

            <Link href="/results" aria-label="Exam Results" className="flex lg:hidden items-center justify-center h-8 w-8 rounded-lg border border-border bg-muted/50 text-foreground">
              <FileSpreadsheet className="h-4 w-4 text-primary" />
            </Link>

            <div className="hidden sm:flex items-center gap-2">
              {student ? (
                <Link href="/student/profile" className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-2.5 py-1 text-xs font-bold text-primary">
                  <User className="h-3.5 w-3.5" />
                  <span className="truncate max-w-[90px]">{student.fullName.split(" ")[0]}</span>
                </Link>
              ) : staff ? (
                <Link href={staffDashboardRoute} className="flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-bold text-indigo-600">
                  <Briefcase className="h-3.5 w-3.5" />
                  <span className="truncate max-w-[90px]">{staff.fullName.split(" ")[0]}</span>
                </Link>
              ) : (
                <div className="relative" ref={loginDropdownRef}>
                  <button type="button" onClick={() => setLoginDropdownOpen(!loginDropdownOpen)} className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary text-xs font-bold text-primary-foreground hover:opacity-90 transition cursor-pointer shadow-sm">
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Login</span>
                    <ChevronDown className="h-3 w-3" />
                  </button>

                  {loginDropdownOpen && (
                    <div className="nav-dropdown absolute right-0 mt-1.5 w-44 rounded-xl border border-border bg-card p-1 shadow-xl z-50">
                      <Link href="/student/login" onClick={() => setLoginDropdownOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-muted text-foreground">
                        <Image src="/logo.png" width={16} height={16} className="h-4 w-4 object-contain shrink-0" alt="Student login" />
                        <span>Student Login</span>
                      </Link>
                      <Link href="/staff/login" onClick={() => setLoginDropdownOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-muted text-foreground">
                        <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>Staff Login</span>
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <ThemeToggle />
            </div>

            <button onClick={toggleMobileMenu} aria-label="Toggle navigation drawer" className="flex lg:hidden h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-foreground cursor-pointer">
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