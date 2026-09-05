"use client";

import React from "react";
import { usePathname } from "next/navigation";
import CampusStatusStrip from "@/components/CampusStatusStrip";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isInternalWorkspace =
    (pathname.startsWith("/staff") && pathname !== "/staff/login") ||
    (pathname.startsWith("/admin") && pathname !== "/admin/login");

  if (isInternalWorkspace) {
    return <main className="flex-1 min-h-screen">{children}</main>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Unified sticky container holding both the live ops strip and the main navigation */}
      <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur-md transition-colors">
        <CampusStatusStrip />
        <Navbar />
      </header>

      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}