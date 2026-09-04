"use client";

import React from "react";
import { usePathname } from "next/navigation";
import CampusStatusStrip from "@/components/CampusStatusStrip";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Hide public headers and footers on internal workspaces
  // (Keep them on login pages if desired)
  const isInternalWorkspace =
    (pathname.startsWith("/staff") && pathname !== "/staff/login") ||
    (pathname.startsWith("/admin") && pathname !== "/admin/login");

  if (isInternalWorkspace) {
    return <main className="flex-1 min-h-screen">{children}</main>;
  }

  return (
    <>
      <CampusStatusStrip />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}