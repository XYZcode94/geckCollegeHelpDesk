"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";

let visitCountRequest: Promise<number> | null = null;

async function requestVisitCount(method: "GET" | "POST"): Promise<number> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch("/api/track", {
      method,
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error("Visit counter request failed");
    }

    const result: { success?: boolean; data?: { count?: unknown } } =
      await response.json();
    const count = result.data?.count;

    if (
      !result.success ||
      typeof count !== "number" ||
      !Number.isSafeInteger(count) ||
      count < 0
    ) {
      throw new Error("Visit counter returned an invalid response");
    }

    return count;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export default function VisitorCounter() {
  const [count, setCount] = useState<number | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    const visitKey = "gec_site_visit_recorded";
    let hasTracked = false;

    try {
      hasTracked = sessionStorage.getItem(visitKey) === "true";
      if (!hasTracked) sessionStorage.setItem(visitKey, "true");
    } catch {
      setUnavailable(true);
      return;
    }

    if (!visitCountRequest) {
      visitCountRequest = requestVisitCount(hasTracked ? "GET" : "POST");
    }
    const request = visitCountRequest;

    request
      .then((nextCount) => {
        if (active) setCount(nextCount);
      })
      .catch(() => {
        if (active) setUnavailable(true);
        if (!hasTracked) {
          try {
            sessionStorage.removeItem(visitKey);
          } catch {
            setUnavailable(true);
          }
        }
      })
      .finally(() => {
        if (visitCountRequest === request) visitCountRequest = null;
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div
      aria-live="polite"
      className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[10px] text-muted-foreground sm:text-[11px]"
    >
      <Users className="h-3.5 w-3.5 text-[#e7b64b]" />
      <span className="whitespace-nowrap">Site visits:</span>
      <span className="font-mono font-bold text-foreground">
        {count !== null
          ? count.toLocaleString()
          : unavailable
            ? "Unavailable"
            : "Loading"}
      </span>
    </div>
  );
}