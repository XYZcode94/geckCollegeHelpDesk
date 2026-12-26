"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShieldAlert,
  ShieldCheck,
  Radio,
  LayoutDashboard,
  User,
  BookOpen,
  Building2,
  Users,
  ArrowLeft,
  FileSpreadsheet,
  CalendarDays,
  Images,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  FileText,
  DollarSign,
  Shield,
  Trophy,
  GraduationCap,
  ClipboardList,
  Receipt,
  HelpCircle,
  ChevronRight,
  Sparkles,
  Bell,
  Sun,
  Moon,
  Wrench,
  Mail,
  UserCog,
} from "lucide-react";
import type { StaffSession, StaffRoleType } from "@/lib/auth";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

function getNavigationForRole(
  role: StaffRoleType | "WEBMASTER",
  department?: string
): NavItem[] {
  const dept = (department || "").toLowerCase();

  // 1. Estate & Maintenance Personnel Routing
  if (
    dept.includes("estate") ||
    dept.includes("maintenance") ||
    dept.includes("facility")
  ) {
    return [
      { label: "Facility Console", href: "/staff/estate/dashboard", icon: Wrench },
      { label: "Campus Status & Grid", href: "/staff/estate/facilities", icon: Sparkles },
      { label: "Maintenance Workorders", href: "/staff/estate/workorders", icon: LifeBuoy },
      { label: "Broadcast Notices", href: "/staff/dashboard", icon: Bell },
      { label: "My Profile", href: "/staff/profile", icon: User },
    ];
  }

  // 2. Standard Institutional Role Routing
  switch (role) {
    case "WEBMASTER":
      return [
        { label: "Control Center", href: "/staff/webmaster/dashboard", icon: LayoutDashboard },
        { label: "Account Approvals", href: "/staff/webmaster/verifications", icon: ShieldCheck },
        { label: "Grievance Complaints", href: "/staff/webmaster/complaints", icon: LifeBuoy },
        { label: "Campus Status Strip", href: "/staff/webmaster/campus-status", icon: Radio },
        { label: "Anti-Ragging / IC", href: "/staff/webmaster/anti-ragging", icon: ShieldAlert },
        { label: "Department Profiles", href: "/staff/webmaster/departments", icon: Building2 },
        { label: "Faculty Directory", href: "/staff/webmaster/faculty", icon: Users },
        { label: "Staff Directory", href: "/staff/webmaster/staff", icon: UserCog },
        { label: "Notice Board & Ticker", href: "/staff/webmaster/notices", icon: Bell },
        { label: "Student Resources", href: "/staff/webmaster/resources", icon: BookOpen },
        { label: "Timetables", href: "/staff/webmaster/timetables", icon: FileSpreadsheet },
        { label: "Academic Calendar", href: "/staff/webmaster/academic-calendar", icon: CalendarDays },
        { label: "Photo Gallery", href: "/staff/webmaster/gallery", icon: Images },
        { label: "Sports Society", href: "/staff/webmaster/sports-society", icon: Trophy },
        { label: "Academic Repository", href: "/staff/webmaster/academic-repository", icon: FileSpreadsheet },
        { label: "Clubs & Facilities", href: "/staff/webmaster/campus", icon: Sparkles },
        { label: "Semester Progression", href: "/staff/webmaster/semester-progression", icon: GraduationCap },
        { label: "Public Inquiries", href: "/staff/webmaster/inquiries", icon: Mail },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "HOD":
      return [
        { label: "HOD Dashboard", href: "/staff/hod/dashboard", icon: LayoutDashboard },
        { label: "Account Approvals", href: "/staff/approvals", icon: ShieldCheck },
        { label: "Department Faculty", href: "/staff/hod/faculty", icon: Users },
        { label: "Students & Batches", href: "/staff/hod/students", icon: Building2 },
        { label: "Timetable", href: "/staff/hod/timetable", icon: FileSpreadsheet },
        { label: "Department Tickets", href: "/staff/hod/complaints", icon: LifeBuoy },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "FACULTY":
      return [
        { label: "Faculty Dashboard", href: "/staff/faculty/dashboard", icon: LayoutDashboard },
        { label: "Account Approvals", href: "/staff/approvals", icon: ShieldCheck },
        { label: "Assigned Classes", href: "/staff/faculty/classes", icon: BookOpen },
        { label: "Student Tickets", href: "/staff/faculty/complaints", icon: LifeBuoy },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "DEAN":
      return [
        { label: "Dean Dashboard", href: "/staff/dean/dashboard", icon: LayoutDashboard },
        { label: "Account Approvals", href: "/staff/approvals", icon: ShieldCheck },
        { label: "Academic Affairs", href: "/staff/dean/academics", icon: GraduationCap },
        { label: "Departments", href: "/staff/dean/departments", icon: Building2 },
        { label: "Faculty Records", href: "/staff/dean/faculty", icon: Users },
        { label: "Escalated Grievances", href: "/staff/dean/complaints", icon: LifeBuoy },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "REGISTRAR":
    case "CLERK":
      return [
        { label: "Registrar Console", href: "/staff/registrar/dashboard", icon: LayoutDashboard },
        { label: "Account Approvals", href: "/staff/approvals", icon: ShieldCheck },
        { label: "Student Records", href: "/staff/registrar/students", icon: Users },
        { label: "Official Notices", href: "/staff/registrar/notices", icon: FileText },
        { label: "Verification Requests", href: "/staff/registrar/verification", icon: ClipboardList },
        { label: "Administrative Tickets", href: "/staff/registrar/complaints", icon: LifeBuoy },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "ACCOUNTANT":
    case "ACCOUNTANT_CLERK":
      return [
        { label: "Accounts Dashboard", href: "/staff/accounts/dashboard", icon: LayoutDashboard },
        { label: "Fee Collections", href: "/staff/accounts/fees", icon: DollarSign },
        { label: "Receipts & Invoices", href: "/staff/accounts/receipts", icon: Receipt },
        { label: "Fee Complaints", href: "/staff/accounts/complaints", icon: LifeBuoy },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "LIBRARIAN":
      return [
        { label: "Library Dashboard", href: "/staff/librarian/dashboard", icon: LayoutDashboard },
        { label: "Book Catalog", href: "/staff/librarian/books", icon: BookOpen },
        { label: "Book Inquiries", href: "/staff/librarian/complaints", icon: LifeBuoy },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "WARDEN":
    case "HOSTEL_INCHARGE":
    case "MESS_INCHARGE":
      return [
        { label: "Hostel Overview", href: "/staff/hostel/dashboard", icon: LayoutDashboard },
        { label: "Hostel Complaints", href: "/staff/hostel/complaints", icon: LifeBuoy },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "LAB_ASSISTANT":
      return [
        { label: "Lab Dashboard", href: "/staff/lab/dashboard", icon: LayoutDashboard },
        { label: "Equipment Complaints", href: "/staff/lab/complaints", icon: LifeBuoy },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "GUARD":
      return [
        { label: "Security Console", href: "/staff/security/dashboard", icon: LayoutDashboard },
        { label: "Visitor Log", href: "/staff/security/visitors", icon: Shield },
        { label: "Incident Reports", href: "/staff/security/incidents", icon: LifeBuoy },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "OTHER":
    default:
      return [
        { label: "Workspace Overview", href: "/staff/dashboard", icon: LayoutDashboard },
        { label: "Account Approvals", href: "/staff/approvals", icon: ShieldCheck },
        { label: "Help & Inquiries", href: "/staff/help", icon: HelpCircle },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];
  }
}

interface StaffShellProps {
  staff: StaffSession & {
    employeeId?: string;
    id?: string;
    email?: string;
  };
  children: React.ReactNode;
}

function subscribeToTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerThemeSnapshot() {
  return true;
}

export function StaffShell({ staff, children }: StaffShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isDark = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const toggleTheme = () => {
    const root = document.documentElement;
    if (root.classList.contains("dark")) {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    }
  };

  const isAuthPage = pathname === "/staff/login" || pathname === "/staff/set-password";
  if (isAuthPage) {
    return <>{children}</>;
  }

  const navItems = getNavigationForRole(
    staff.role as StaffRoleType | "WEBMASTER",
    staff.department
  );

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await fetch("/api/staff/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout request failed:", err);
    } finally {
      localStorage.removeItem("staff_session");
      sessionStorage.clear();
      router.refresh();
      router.replace("/staff/login");
    }
  };

  return (
    <div className="min-h-svh bg-background text-foreground flex flex-col md:flex-row antialiased selection:bg-primary/20 selection:text-primary">
      {/* Mobile Sticky Navigation Bar */}
      <div className="md:hidden flex items-center justify-between gap-2 border-b border-border bg-card/95 backdrop-blur-md px-3 sm:px-4 py-2.5 sticky top-0 z-40">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 shrink-0 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs shadow-xs">
            GEC
          </div>
          <span className="text-sm font-bold tracking-tight text-foreground truncate">
            {staff.department || "Campus Suite"}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground hover:bg-muted transition cursor-pointer"
            aria-label="Toggle Theme Mode"
          >
            {isDark ? <Sun className="h-4 w-4 text-primary" /> : <Moon className="h-4 w-4 text-primary" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted/60 text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Toggle Navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Desktop & Mobile Drawer Sidebar */}
      <aside
        style={{ height: undefined }}
        className={`fixed inset-y-0 left-0 z-50 h-dvh md:h-auto w-72 sm:w-64 md:w-56 lg:w-64 shrink-0 border-r border-border bg-card flex flex-col justify-between transition-transform duration-200 md:static md:translate-x-0 pb-[env(safe-area-inset-bottom)] md:pb-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-full min-h-0">
          {/* Institution / Brand Identity */}
          <div className="p-4 lg:p-5 border-b border-border flex items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-xs font-black text-sm shrink-0">
                GEC
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-black tracking-tight truncate text-foreground">
                  College Workspace
                </h2>
                <p className="text-[11px] font-semibold text-muted-foreground truncate">
                  {staff.department || "Academic Affairs"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close Navigation Drawer"
              className="md:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50 text-foreground hover:bg-muted transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Role-Adaptive Navigation Links */}
          <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto overscroll-contain no-scrollbar">
            <div className="px-2 py-1.5 text-[10px] font-mono font-extrabold uppercase tracking-widest text-muted-foreground">
              Workspace Menu
            </div>

            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              title="Return to Public Campus Portal"
              className="flex min-h-11 items-center gap-2.5 px-3 py-2.5 rounded-xl bg-accent hover:opacity-90 border border-primary/20 text-accent-foreground font-bold text-xs shadow-xs transition-opacity mb-2"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 text-primary" />
              <span>College Portal Home</span>
            </Link>

            <div className="pt-1 pb-1">
              <div className="border-t border-border" />
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              // Safe route matching: exact match or strict sub-path on a slash boundary
              const isActive =
                pathname === item.href ||
                (item.href !== "/staff/webmaster/dashboard" &&
                  item.href !== "/staff/dashboard" &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-11 items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground font-bold shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted font-medium"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-primary-foreground" : "text-primary"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="h-3.5 w-3.5 opacity-80 shrink-0" />}
                </Link>
              );
            })}
          </nav>

          {/* User Profile Footer & Sign Out */}
          <div className="p-3 border-t border-border bg-muted/20 space-y-2 shrink-0">
            <div className="p-2.5 rounded-xl bg-card border border-border shadow-xs">
              <div className="flex items-center justify-between mb-1 gap-2">
                <span className="text-xs font-bold text-foreground truncate min-w-0">
                  {staff.fullName}
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-extrabold uppercase tracking-wider bg-accent text-accent-foreground border border-primary/25 shrink-0">
                  {staff.role}
                </span>
              </div>
              <p className="text-[11px] font-mono text-muted-foreground truncate">
                {staff.employeeId || staff.email || staff.id || "Personnel Active"}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full min-h-11 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border border-border bg-card hover:bg-destructive/10 hover:border-destructive/30 hover:text-destructive text-muted-foreground transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{loggingOut ? "Signing Out..." : "Sign Out"}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Backdrop overlay for mobile drawer */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      {/* Main Content Viewport with Sticky Desktop Header */}
      <div className="flex-1 flex flex-col min-w-0 bg-background">
        <header className="hidden md:flex h-14 border-b border-border bg-card/60 backdrop-blur-md px-6 items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2 text-xs text-muted-foreground min-w-0">
            <span className="font-semibold text-foreground">Workspace</span>
            <span className="text-border">/</span>
            <span className="font-mono text-primary uppercase text-[11px] font-bold truncate">
              {staff.department ? staff.department.toUpperCase() : staff.role}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-muted/50 hover:bg-muted text-xs font-semibold text-foreground transition cursor-pointer"
              title="Toggle Light / Dark Mode"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-primary" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-primary" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Dynamic Route Children Canvas */}
        <main className="flex-1 bg-background text-foreground min-w-0 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}