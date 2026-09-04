"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  User,
  LogOut,
  ArrowLeft,
  Library,
  HelpCircle,
} from "lucide-react";

export default function LibrarianLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout failure:", err);
    }
    localStorage.removeItem("staff_session");
    router.replace("/staff/login");
    router.refresh();
  };

  const navLinks = [
    {
      name: "Overview",
      href: "/staff/librarian/dashboard",
      icon: Library,
    },
    {
      name: "Book Catalog & Circulation",
      href: "/staff/librarian/books",
      icon: BookOpen,
    },
    {
      name: "Library Help Desk",
      href: "/staff/librarian/complaints",
      icon: HelpCircle,
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top Operations Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

          {/* Left: Return & Brand */}
          <div className="flex items-center gap-3 min-w-0">

            <div className="h-5 w-px bg-border shrink-0" />

            <div className="flex items-center gap-2.5 truncate">
              <div className="h-8 w-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                <Library className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold truncate">
                Librarian Console
              </span>
            </div>
          </div>

          {/* Right: Profile & Sign Out Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/staff/profile"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${pathname === "/staff/profile"
                  ? "border-primary bg-secondary text-primary font-bold"
                  : "border-border bg-card hover:bg-muted text-foreground"
                }`}
            >
              <User className="h-3.5 w-3.5 text-primary" />
              <span>Profile</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive/20 text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Horizontal Navigation Sub-bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto py-2 border-t border-border/50 text-xs">
          {navLinks.map((tab) => {
            const Icon = tab.icon;
            const isActive = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-colors ${isActive
                    ? "bg-primary text-primary-foreground font-bold shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.name}</span>
              </Link>
            );
          })}
        </div>
      </header>

      {/* Main Workspace Body */}
      <main className="flex-1">{children}</main>
    </div>
  );
}