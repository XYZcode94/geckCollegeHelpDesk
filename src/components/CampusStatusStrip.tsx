"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  Radio,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ArrowUpRight,
} from "lucide-react";
import { normalizeCampusDestination } from "@/lib/campusStatus";

interface StatusItem {
  id: string;
  facility: string;
  currentDetail: string;
  status: string;
  route: string;
}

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
  const [items, setItems] = useState<StatusItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const rotateTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastFetchedRef = useRef<number>(0);

  useEffect(() => {
    let isMounted = true;
    let inFlight = false;
    let activeController: AbortController | null = null;
    let timeoutId: number | null = null;

    const fetchLiveUpdates = async () => {
      if (inFlight || document.hidden) return;
      inFlight = true;
      lastFetchedRef.current = Date.now();

      activeController = new AbortController();
      timeoutId = window.setTimeout(() => activeController?.abort(), 6000);

      try {
        const res = await fetch("/api/status", { signal: activeController.signal });
        if (!res.ok) throw new Error("Campus status request failed");

        const data: {
          success?: boolean;
          data?: Array<{
            id?: string;
            facilityId?: string;
            facility?: string;
            facilityName?: string;
            currentDetail?: string;
            status?: string;
            route?: string | null;
          }>;
        } = await res.json();
        if (!data.success || !Array.isArray(data.data)) {
          throw new Error("Campus status response is invalid");
        }

        const nextItems = data.data.flatMap((item) => {
          const id = item.facilityId || item.id;
          const facility = item.facilityName || item.facility;
          const route = normalizeCampusDestination(item.route);
          if (!id || !facility || !route) return [];

          return [{
            id,
            facility,
            currentDetail: item.currentDetail || "",
            status: item.status || "",
            route,
          }];
        });

        if (isMounted) {
          setItems(nextItems);
          setCurrentIndex((index) => (nextItems.length ? index % nextItems.length : 0));
          setLoadError(false);
        }
      } catch {
        if (isMounted && !activeController?.signal.aborted) setLoadError(true);
      } finally {
        if (timeoutId !== null) {
          window.clearTimeout(timeoutId);
          timeoutId = null;
        }
        inFlight = false;
        if (isMounted) setIsLoading(false);
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && Date.now() - lastFetchedRef.current >= 30_000) {
        fetchLiveUpdates();
      }
    };

    fetchLiveUpdates();
    const syncInterval = setInterval(fetchLiveUpdates, 30_000);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      activeController?.abort();
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      clearInterval(syncInterval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (isPaused || items.length <= 1) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    rotateTimerRef.current = setInterval(() => {
      if (!document.hidden) {
        setCurrentIndex((prev) => (prev + 1) % items.length);
      }
    }, 4500);

    return () => {
      if (rotateTimerRef.current) clearInterval(rotateTimerRef.current);
    };
  }, [isPaused, items.length]);

  const handleNext = () => {
    if (items.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const handlePrev = () => {
    if (items.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  return (
    <aside
      aria-label="Live Campus Operations Strip"
      className="border-b border-border/80 bg-background/95 backdrop-blur-md text-foreground transition-colors overflow-hidden select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto max-w-7xl px-2.5 sm:px-6 lg:px-8 py-1.5">
        <div className="flex items-center justify-between gap-1.5 sm:gap-3">
          
          {/* Live Indicator Pill */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2 sm:px-2.5 py-1 border border-emerald-500/20"
              aria-label="Live Campus Operations"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <span className="sr-only min-[380px]:not-sr-only sm:hidden">Live</span>
                <span className="hidden sm:inline">Live Ops</span>
              </span>
            </div>
          </div>

          <div className="relative flex-1 min-w-0 overflow-hidden h-9">
            {items.length === 0 && (
              <div
                role="status"
                className="flex h-full items-center px-1.5 sm:px-2 text-xs text-muted-foreground"
              >
                <span className="truncate">
                  {isLoading
                    ? "Loading campus status..."
                    : loadError
                      ? "Campus status is temporarily unavailable."
                      : "No campus status updates are available."}
                </span>
              </div>
            )}

            {items.map((item, idx) => {
              const isCurrent = idx === currentIndex;

              return (
                <div
                  key={item.id}
                  aria-hidden={!isCurrent}
                  className={`absolute inset-0 flex items-center justify-between gap-1.5 transition-all duration-500 ease-out ${
                    isCurrent
                      ? "translate-x-0 opacity-100 pointer-events-auto"
                      : idx < currentIndex
                      ? "-translate-x-full opacity-0 pointer-events-none invisible"
                      : "translate-x-full opacity-0 pointer-events-none invisible"
                  }`}
                >
                  <Link
                    href={item.route}
                    tabIndex={isCurrent ? 0 : -1}
                    className="group inline-flex items-center gap-2 min-w-0 flex-1 pr-1 hover:opacity-90 transition-opacity"
                  >
                    <div
                      className="hidden min-[400px]:flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105"
                    >
                      <Radio className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </div>

                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-bold text-foreground text-xs group-hover:text-primary transition-colors truncate">
                        {item.facility}
                      </span>
                      <span className="text-muted-foreground/40 hidden sm:inline">•</span>
                      <span className="text-[11px] text-muted-foreground truncate hidden sm:inline">
                        {item.currentDetail}
                      </span>
                      <ArrowUpRight className="hidden sm:inline-block h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </Link>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <span
                      className={`rounded-md px-1.5 sm:px-2 py-0.5 text-[9px] font-bold tracking-tight border uppercase ${getStatusBadgeStyle(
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
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 pl-1.5 sm:pl-2 border-l border-border/80">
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
              aria-label={isPaused ? "Resume auto-rotation" : "Pause auto-rotation"}
              title={isPaused ? "Resume auto-rotation" : "Pause auto-rotation"}
              disabled={items.length <= 1}
              className="hidden min-[380px]:inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
            >
              {isPaused ? <Play className="h-3.5 w-3.5 sm:h-3 sm:w-3" /> : <Pause className="h-3.5 w-3.5 sm:h-3 sm:w-3" />}
            </button>

            {/* Prev / Next Arrows */}
            <div className="flex items-center">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous Status"
                disabled={items.length <= 1}
                className="inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next Status"
                disabled={items.length <= 1}
                className="inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </aside>
  );
}