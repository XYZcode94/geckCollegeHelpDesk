"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import CampusStatusStrip from "@/components/CampusStatusStrip";
import { Navbar, type DepartmentNav } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import AndroidInstallBanner from "@/components/AndroidInstallBanner";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import dynamic from "next/dynamic";
import { recordRouteVisit } from "@/lib/navHistory";

const EmblemIntro = dynamic(() => import("@/components/EmblemIntro"), {
  ssr: false,
});

interface SiteShellProps {
  children: React.ReactNode;
  initialDepartments?: DepartmentNav[];
}

export default function SiteShell({ children, initialDepartments = [] }: SiteShellProps) {
  const pathname = usePathname();
  const [headerVisible, setHeaderVisible] = useState(true);
  const previousScrollY = useRef(0);

  useEffect(() => {
    recordRouteVisit(pathname);
  }, [pathname]);

  useEffect(() => {
    previousScrollY.current = window.scrollY;
    let frame = 0;
    const updateHeader = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - previousScrollY.current;
      // Avoid flickering from tiny wheel / trackpad movements.
      if (currentScrollY < 72) setHeaderVisible(true);
      else if (Math.abs(delta) > 8) setHeaderVisible(delta < 0);
      previousScrollY.current = currentScrollY;
      frame = 0;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(updateHeader);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  const isInternalWorkspace =
    (pathname.startsWith("/staff") && pathname !== "/staff/login") ||
    (pathname.startsWith("/admin") && pathname !== "/admin/login");

  if (isInternalWorkspace) {
    return <main className="flex-1 min-h-screen">{children}</main>;
  }

  return (
    <div className="site-frame flex min-h-screen flex-col">
      {/* Sticky header container holding the two operational tiers */}
      <header
        className={`sticky top-0 z-50 w-full bg-background/95 backdrop-blur-md transition-transform duration-300 ease-out ${
          headerVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <CampusStatusStrip />
        <Navbar initialDepartments={initialDepartments} />
        <ScrollProgressBar />
      </header>

      <main className="flex-1">{children}</main>
      <AndroidInstallBanner />
      <Footer />
      {pathname === "/" ? <EmblemIntro /> : null}
    </div>
  );
}