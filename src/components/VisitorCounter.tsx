"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";

interface VisitorStats {
  lifetimeUniqueVisitors: number;
  todayUniqueVisitors: number;
}

let inFlightVisitorRequest: Promise<VisitorStats> | null = null;

function isValidCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 6000
): Promise<VisitorStats> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      cache: "no-store",
      credentials: "same-origin",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Visitor endpoint returned HTTP ${response.status}`);
    }

    const result: {
      success?: boolean;
      data?: {
        lifetimeUniqueVisitors?: unknown;
        todayUniqueVisitors?: unknown;
      };
    } = await response.json();

    const lifetime = result.data?.lifetimeUniqueVisitors;
    const today = result.data?.todayUniqueVisitors;

    if (!result.success || !isValidCount(lifetime) || !isValidCount(today)) {
      throw new Error("Visitor endpoint returned invalid statistics");
    }

    return {
      lifetimeUniqueVisitors: lifetime,
      todayUniqueVisitors: today,
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function trackVisitWithBoundedRetry(): Promise<VisitorStats> {
  try {
    return await fetchWithTimeout("/api/analytics/visitor", { method: "POST" });
  } catch {
    // Bounded single retry with small backoff + jitter for transient serverless hiccups.
    // Server-side DB uniqueness guarantees retries never double-count.
    await new Promise((resolve) =>
      window.setTimeout(resolve, 400 + Math.floor(Math.random() * 200))
    );
    return await fetchWithTimeout("/api/analytics/visitor", { method: "POST" });
  }
}

export default function VisitorCounter() {
  const [stats, setStats] = useState<VisitorStats | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;

    // Deduplicate concurrent mounts (e.g., React Strict Mode double effect)
    if (!inFlightVisitorRequest) {
      inFlightVisitorRequest = trackVisitWithBoundedRetry();
    }
    const request = inFlightVisitorRequest;

    request
      .then((nextStats) => {
        if (active) {
          setStats(nextStats);
          setUnavailable(false);
        }
      })
      .catch(() => {
        if (active) {
          setUnavailable(true);
        }
      })
      .finally(() => {
        if (inFlightVisitorRequest === request) {
          inFlightVisitorRequest = null;
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const lifetimeLabel = stats
    ? stats.lifetimeUniqueVisitors.toLocaleString("en-IN")
    : unavailable
      ? "Unavailable"
      : "—";

  const todayLabel = stats
    ? stats.todayUniqueVisitors.toLocaleString("en-IN")
    : unavailable
      ? "—"
      : "—";

  return (
    <div
      aria-live="polite"
      aria-label="Unique website visitors"
      title="Anonymous unique browser visitors (Asia/Kolkata day boundary)"
      className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[10px] text-muted-foreground sm:text-[11px]"
    >
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <Users className="h-3.5 w-3.5 shrink-0 text-[#e7b64b]" aria-hidden="true" />
        <span>Visitors:</span>
        <span className="min-w-[1.5ch] font-mono font-bold tabular-nums text-foreground">
          {lifetimeLabel}
        </span>
      </span>
      <span aria-hidden="true" className="text-border">•</span>
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <span>Today:</span>
        <span className="min-w-[1.5ch] font-mono font-bold tabular-nums text-foreground">
          {todayLabel}
        </span>
      </span>
    </div>
  );
}
