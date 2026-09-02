"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { liveCampusStatus } from "@/data/helpdeskData";
import { Stethoscope, BookOpen, Utensils, ShieldAlert, Radio } from "lucide-react";

interface StatusItem {
  id: string;
  facility: string;
  currentDetail: string;
  status: string;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  medical: Stethoscope,
  library: BookOpen,
  mess: Utensils,
  security: ShieldAlert,
};

const routeMap: Record<string, string> = {
  medical: "/resources/health",
  library: "/resources/library",
  mess: "/campus/mess",
  security: "/contact",
};

export default function CampusStatusStrip() {
  // Start with instant local helpdesk data so desktop is never blank
  const [items, setItems] = useState<StatusItem[]>(() =>
    liveCampusStatus.map((item) => ({
      id: item.id,
      facility: item.facility,
      currentDetail: item.currentDetail,
      status: item.status,
    }))
  );

  useEffect(() => {
    let isMounted = true;

    const fetchLiveUpdates = async () => {
      try {
        const res = await fetch("/api/status", { cache: "no-store" });
        if (!res.ok) return;

        const data = await res.json();
        if (data.success && Array.isArray(data.data) && data.data.length > 0 && isMounted) {
          setItems(
            data.data.map((d: any) => ({
              id: d.facilityId || d.id,
              facility: d.facilityName || d.facility,
              currentDetail: d.currentDetail,
              status: d.status,
            }))
          );
        }
      } catch {
        // Silently retain initial fallback data if the API is unreachable
      }
    };

    fetchLiveUpdates();
    const timer = setInterval(fetchLiveUpdates, 30000);

    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <aside
      aria-label="Live Campus Operations Strip"
      className="hidden md:block border-b border-border/80 bg-card/60 backdrop-blur-md text-foreground transition-colors"
    >
      <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          
          {/* Live Indicator */}
          <div className="flex items-center gap-2 shrink-0 pr-3 border-r border-border">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 select-none">
              Live Status
            </span>
          </div>

          {/* 4 Clickable Status Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 w-full">
            {items.map((item) => {
              const Icon = iconMap[item.id] || Radio;
              const linkHref = routeMap[item.id] || "/";

              return (
                <Link
                  href={linkHref}
                  key={item.id}
                  className="group flex items-center justify-between rounded-xl bg-muted/40 hover:bg-muted px-3 py-1.5 text-xs border border-border/70 hover:border-indigo-500/40 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 transition-transform group-hover:scale-110" />
                    <div className="truncate">
                      <span className="font-bold text-foreground block truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-tight">
                        {item.facility}
                      </span>
                      <span className="text-[10px] text-muted-foreground block truncate leading-tight">
                        {item.currentDetail}
                      </span>
                    </div>
                  </div>
                  <span className="ml-2 shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    {item.status}
                  </span>
                </Link>
              );
            })}
          </div>

        </div>
      </div>
    </aside>
  );
}