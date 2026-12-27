"use client";

import React, { useEffect, useRef, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";

type BannerState = "hidden" | "offline" | "restored";

export function NetworkStatusBanner() {
  const [status, setStatus] = useState<BannerState>("hidden");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const syncInitial = () => {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setStatus("offline");
      }
    };
    syncInitial();

    const handleOffline = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setStatus("offline");
    };

    const handleOnline = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setStatus("restored");
      timerRef.current = setTimeout(() => {
        setStatus("hidden");
      }, 3200);
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (status === "hidden") return null;

  const isOffline = status === "offline";

  return (
    <div
      role={isOffline ? "alert" : "status"}
      aria-live={isOffline ? "assertive" : "polite"}
      className={`fixed top-0 inset-x-0 z-[110] flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold shadow-sm ${
        isOffline
          ? "bg-rose-600 text-white"
          : "bg-emerald-600 text-white"
      }`}
    >
      {isOffline ? (
        <>
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>No internet connection — some actions may be unavailable.</span>
        </>
      ) : (
        <>
          <Wifi className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Connection restored.</span>
        </>
      )}
    </div>
  );
}
