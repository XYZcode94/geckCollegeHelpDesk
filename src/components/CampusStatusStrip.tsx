"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { liveCampusStatus } from "@/data/helpdeskData";
import {
  Stethoscope,
  BookOpen,
  Utensils,
  ShieldAlert,
  Radio,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ArrowUpRight,
} from "lucide-react";

interface StatusItem {
  id: string;
  facility: string;
  currentDetail: string;
  status: string;
}

const facilityConfig: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    route: string;
    accent: string;
    iconBg: string;
  }
> = {
  medical: {
    icon: Stethoscope,
    route: "/resources/health",
    accent: "text-rose-500 dark:text-rose-400",
    iconBg: "bg-rose-500/10 border-rose-500/20",
  },
  library: {
    icon: BookOpen,
    route: "/resources/library",
    accent: "text-blue-500 dark:text-blue-400",
    iconBg: "bg-blue-500/10 border-blue-500/20",
  },
  mess: {
    icon: Utensils,
    route: "/campus/mess",
    accent: "text-amber-500 dark:text-amber-400",
    iconBg: "bg-amber-500/10 border-amber-500/20",
  },
  security: {
    icon: ShieldAlert,
    route: "/contact",
    accent: "text-emerald-500 dark:text-emerald-400",
    iconBg: "bg-emerald-500/10 border-emerald-500/20",
  },
};

const getStatusBadgeStyle = (status: string) => {
  const s = status.toLowerCase();
  if (s.includes("open") || s.includes("active") || s.includes("available")) {
    return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25";
  }
  if (s.includes("busy") || s.includes("limited") || s.includes("slot")) {
    return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25";
  }
  if (s.includes("closed") || s.includes("alert")) {
    return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25";
  }
  return "bg-muted text-muted-foreground border-border";
};

export default function CampusStatusStrip() {
  const [items, setItems] = useState<StatusItem[]>(() =>
    liveCampusStatus.map((item) => ({
      id: item.id,
      facility: item.facility,
      currentDetail: item.currentDetail,
      status: item.status,
    }))
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const rotateTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Periodic API synchronization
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
        // Retain fallback data if request fails
      }
    };

    fetchLiveUpdates();
    const syncInterval = setInterval(fetchLiveUpdates, 30000);

    return () => {
      isMounted = false;
      clearInterval(syncInterval);
    };
  }, []);

  // Horizontal auto-shuffle ticker
  useEffect(() => {
    if (isPaused || items.length <= 1) return;

    rotateTimerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 4500);

    return () => {
      if (rotateTimerRef.current) clearInterval(rotateTimerRef.current);
    };
  }, [isPaused, items.length]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const currentItem = items[currentIndex] || items[0];
  const conf = facilityConfig[currentItem?.id] || {
    icon: Radio,
    route: "/",
    accent: "text-primary",
    iconBg: "bg-primary/10 border-primary/20",
  };

  return (
    <aside
      aria-label="Live Campus Operations Strip"
      className="border-b border-border/80 bg-background/95 backdrop-blur-md text-foreground transition-colors overflow-hidden select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-1.5">
        <div className="flex items-center justify-between gap-3">
          
          {/* Live Indicator Pill */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 border border-emerald-500/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Live Ops
              </span>
            </div>
          </div>

          {/* Central Rotating Card Slide */}
          <div className="relative flex-1 overflow-hidden h-8 sm:h-9">
            {items.map((item, idx) => {
              const itemConf = facilityConfig[item.id] || {
                icon: Radio,
                route: "/",
                accent: "text-primary",
                iconBg: "bg-primary/10 border-primary/20",
              };
              const ItemIcon = itemConf.icon;
              const isCurrent = idx === currentIndex;

              return (
                <div
                  key={item.id}
                  className={`absolute inset-0 flex items-center justify-between transition-all duration-500 ease-out ${
                    isCurrent
                      ? "translate-x-0 opacity-100 pointer-events-auto"
                      : idx < currentIndex
                      ? "-translate-x-full opacity-0 pointer-events-none"
                      : "translate-x-full opacity-0 pointer-events-none"
                  }`}
                >
                  <Link
                    href={itemConf.route}
                    className="group inline-flex items-center gap-2.5 min-w-0 pr-2 hover:opacity-90 transition-opacity"
                  >
                    <div
                      className={`flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-lg border transition-transform duration-200 group-hover:scale-105 ${itemConf.iconBg}`}
                    >
                      <ItemIcon className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${itemConf.accent}`} />
                    </div>

                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-bold text-foreground text-xs group-hover:text-primary transition-colors truncate">
                        {item.facility}
                      </span>
                      <span className="text-muted-foreground/40 hidden sm:inline">•</span>
                      <span className="text-[11px] text-muted-foreground truncate hidden sm:inline">
                        {item.currentDetail}
                      </span>
                      <ArrowUpRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </Link>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[9px] font-bold tracking-tight border uppercase ${getStatusBadgeStyle(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Controls: Pagination Indicators & Manual Step Buttons */}
          <div className="flex items-center gap-1.5 shrink-0 pl-2 border-l border-border/80">
            {/* Step Dots */}
            <div className="hidden sm:flex items-center gap-1 px-1">
              {items.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentIndex(i)}
                  aria-label={`Jump to status item ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === currentIndex
                      ? "w-4 bg-primary"
                      : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/60"
                  }`}
                />
              ))}
            </div>

            {/* Play/Pause indicator */}
            <button
              type="button"
              onClick={() => setIsPaused(!isPaused)}
              title={isPaused ? "Resume auto-rotation" : "Pause auto-rotation"}
              className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
            >
              {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            </button>

            {/* Prev / Next Arrows */}
            <div className="flex items-center">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous Status"
                className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next Status"
                className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </aside>
  );
}