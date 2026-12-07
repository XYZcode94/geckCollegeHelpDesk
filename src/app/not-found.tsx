"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, ArrowRight, Home, Unplug } from "lucide-react";

const ALL_PAGES = [
  { name: "Home Page", href: "/" },
  { name: "Student Help Desk", href: "/student-helpdesk" },
  { name: "Notices & Circulars", href: "/notices" },
  { name: "Examination Results", href: "/results" },
  { name: "Admissions Desk", href: "/admission-help" },
  { name: "Campus & Hostels", href: "/campus" },
  { name: "Computer Science Dept", href: "/departments/cse" },
  { name: "AI & Machine Learning Dept", href: "/departments/aiml" },
  { name: "Electronics & Comm Dept", href: "/departments/ece" },
  { name: "Student Profile", href: "/student/profile" },
  { name: "Grievance Tracker", href: "/student/grievances/track" },
  { name: "Contact & Helplines", href: "/contact" },
];

export default function NotFound() {
  const pathname = usePathname() || "";
  const [search, setSearch] = useState("");

  const filtered = ALL_PAGES.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.href.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen w-full bg-background p-6 sm:p-12 lg:p-16 flex flex-col justify-between selection:bg-primary/20">
      
      {/* 7:5 Ratio Main Split */}
      <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 flex-1 items-start w-full max-w-7xl mx-auto pt-8 sm:pt-16">
        
        {/* Left Side (7-Share: 58.333%) */}
        <div className="w-full lg:w-[58.333%] space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-destructive uppercase">
            <Unplug className="h-4 w-4" />
            <span>Route Severed // 404</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-foreground">
            Page Not Found
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-lg">
            The requested path <span className="font-semibold text-foreground font-mono break-all">{pathname || "/unknown"}</span> could not be resolved or has moved permanently.
          </p>

          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline group"
            >
              <Home className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
              <span>Return to Home</span>
            </Link>
          </div>
        </div>

        {/* Right Side (5-Share: 41.666%) */}
        <div className="w-full lg:w-[41.666%] space-y-6">
          
          {/* Underline Search Input */}
          <div className="relative w-full border-b border-border/80 focus-within:border-primary transition-colors pb-2">
            <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search active pages..."
              className="w-full min-h-11 bg-transparent pl-7 pr-2 py-2 text-base sm:text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
            />
          </div>

          {/* Page Link Directory */}
          <div className="divide-y divide-border/40 overflow-y-auto max-h-[60vh] pr-2">
            {filtered.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between py-3 group text-sm"
              >
                <div className="min-w-0 pr-4">
                  <span className="font-medium text-foreground group-hover:text-primary transition-colors block truncate">
                    {item.name}
                  </span>
                  <span className="text-xs text-muted-foreground font-mono">
                    {item.href}
                  </span>
                </div>

                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all shrink-0" />
              </Link>
            ))}

            {filtered.length === 0 && (
              <p className="py-6 text-sm text-muted-foreground">
                No matching destination found.
              </p>
            )}
          </div>

        </div>

      </div>

      {/* Technical Footer */}
      <div className="w-full max-w-7xl mx-auto border-t border-border/50 pt-6 mt-12 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="font-mono">Status: 404_UNRESOLVED</span>
        <Link href="/contact" className="hover:text-foreground transition-colors">
          Contact Web Desk
        </Link>
      </div>

    </div>
  );
}