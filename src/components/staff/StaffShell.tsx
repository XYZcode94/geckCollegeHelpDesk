"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  LayoutDashboard,
  User,
  BookOpen,
  Building2,
  Users,
  ArrowLeft,
  FileSpreadsheet,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  FileText,
  DollarSign,
  Shield,
  GraduationCap,
  ClipboardList,
  Receipt,
  HelpCircle,
  ChevronRight,
  Sparkles,
  Bell,
} from "lucide-react";
import type { StaffSession, StaffRoleType } from "@/lib/auth";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

function getNavigationForRole(role: StaffRoleType | "WEBMASTER"): NavItem[] {
  switch (role) {
    case "WEBMASTER":
      return [
        { label: "Control Center", href: "/staff/webmaster/dashboard", icon: LayoutDashboard },
        { label: "Notice Board & Ticker", href: "/staff/webmaster/notices", icon: Bell },
        { label: "Student Resources", href: "/staff/webmaster/resources", icon: BookOpen },
        { label: "Clubs & Facilities", href: "/staff/webmaster/campus", icon: Sparkles },
        { label: "Department Profiles", href: "/staff/webmaster/departments", icon: Building2 },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "HOD":
      return [
        { label: "HOD Dashboard", href: "/staff/hod/dashboard", icon: LayoutDashboard },
        { label: "Department Faculty", href: "/staff/hod/faculty", icon: Users },
        { label: "Students & Batches", href: "/staff/hod/students", icon: Building2 },
        { label: "Timetable", href: "/staff/hod/timetable", icon: FileSpreadsheet },
        { label: "Department Tickets", href: "/staff/hod/complaints", icon: LifeBuoy },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "FACULTY":
      return [
        { label: "Faculty Dashboard", href: "/staff/faculty/dashboard", icon: LayoutDashboard },
        { label: "Assigned Classes", href: "/staff/faculty/classes", icon: BookOpen },
        { label: "Student Tickets", href: "/staff/faculty/complaints", icon: LifeBuoy },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    case "DEAN":
      return [
        { label: "Dean Dashboard", href: "/staff/dean/dashboard", icon: LayoutDashboard },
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
    case "OTHER":
      return [
        { label: "Security Console", href: "/staff/security/dashboard", icon: LayoutDashboard },
        { label: "Visitor Log", href: "/staff/security/visitors", icon: Shield },
        { label: "Incident Reports", href: "/staff/security/incidents", icon: LifeBuoy },
        { label: "My Profile", href: "/staff/profile", icon: User },
      ];

    default:
      return [
        { label: "Workspace Overview", href: "/staff/dashboard", icon: LayoutDashboard },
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

export function StaffShell({ staff, children }: StaffShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Exclude shell on auth/setup pages
  const isAuthPage = pathname === "/staff/login" || pathname === "/staff/set-password";
  if (isAuthPage) {
    return <>{children}</>;
  }

  const navItems = getNavigationForRole(staff.role as StaffRoleType | "WEBMASTER");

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
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between border-b border-border bg-card px-4 py-3 sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <Briefcase className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight">Staff Portal</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 rounded-lg border border-border bg-muted/40 text-muted-foreground hover:text-foreground cursor-pointer"
          aria-label="Toggle Navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Desktop & Mobile Drawer Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-card flex flex-col justify-between transition-transform duration-200 md:static md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Institution / Brand Identity */}
          <div className="p-5 border-b border-border flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-xs font-bold text-base shrink-0">
              GEC
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold truncate">College Workspace</h2>
              <p className="text-[11px] text-muted-foreground truncate">
                {staff.department || "Academic Affairs"}
              </p>
            </div>
          </div>

          {/* Role-Adaptive Navigation Links */}
          <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
            <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80">
              Workspace Menu
            </div>

            <Link
              href="/"
              title="Return to Public Campus Portal"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition-colors"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span>College Portal Home</span>
            </Link>

            <div className="pt-1 pb-1">
              <div className="border-t border-border" />
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/staff/webmaster/dashboard" &&
                  item.href !== "/staff/dashboard" &&
                  pathname.startsWith(item.href));

              return (
                <Link
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50 font-medium"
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

          {/* User Profile Badge & Quick Sign Out */}
          <div className="p-3 border-t border-border bg-muted/20">
            <div className="p-2.5 rounded-xl bg-card border border-border/70 mb-2">
              <div className="flex items-center justify-between mb-1 gap-2">
                <span className="text-xs font-bold truncate max-w-[130px]">
                  {staff.fullName}
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20 shrink-0">
                  {staff.role}
                </span>
              </div>
              <p className="text-[11px] font-mono text-muted-foreground truncate">
                {staff.employeeId || staff.email || staff.id || "Active Personnel"}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border border-border bg-background hover:bg-destructive/10 hover:text-destructive transition-colors disabled:opacity-50 cursor-pointer"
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
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}