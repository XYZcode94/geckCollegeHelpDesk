"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Laptop,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
} from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/ToastProvider";

interface ActiveDevice {
  id: string;
  deviceName: string;
  platform: string;
  ipAddress: string | null;
  createdAt: string;
  lastActiveAt: string;
  isCurrent: boolean;
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "Active now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ActiveDevicesCard({
  redirectOnLogout = "/student/login",
  limit,
  viewAllHref,
}: {
  redirectOnLogout?: string;
  limit?: number;
  viewAllHref?: string;
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const toast = useToast();
  const [devices, setDevices] = useState<ActiveDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loggingOutAll, setLoggingOutAll] = useState(false);

  const loadDevices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/sessions", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Could not load active devices.");
      }
      setDevices(Array.isArray(data.sessions) ? data.sessions : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check internet connection and retry.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void loadDevices();
    });

    const handleStorage = (event: StorageEvent) => {
      if (event.key === "geck_auth_logout_at" && event.newValue) {
        router.push(redirectOnLogout);
        router.refresh();
      }
    };
    window.addEventListener("storage", handleStorage);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("geck-auth-sync");
      channel.onmessage = (event) => {
        if (event.data?.type === "LOGOUT_ALL") {
          router.push(redirectOnLogout);
          router.refresh();
        }
      };
    }

    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener("storage", handleStorage);
      channel?.close();
    };
  }, [loadDevices, redirectOnLogout, router]);

  const handleRevokeOne = async (device: ActiveDevice) => {
    const ok = await confirm({
      title: device.isCurrent ? "Sign out of this device?" : "Remove active session?",
      description: device.isCurrent
        ? "You will be signed out of this browser and redirected to login."
        : `Remove "${device.deviceName}" from active sessions?`,
      confirmLabel: device.isCurrent ? "Sign Out" : "Remove",
      variant: "danger",
    });
    if (!ok) return;

    setBusyId(device.id);
    try {
      const res = await fetch(
        `/api/auth/sessions?id=${encodeURIComponent(device.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Could not sign out device.");
      }
      if (data.loggedOutCurrent) {
        try {
          window.localStorage.setItem("geck_auth_logout_at", String(Date.now()));
          if (typeof BroadcastChannel !== "undefined") {
            const ch = new BroadcastChannel("geck-auth-sync");
            ch.postMessage({ type: "LOGOUT_ALL", at: Date.now() });
            ch.close();
          }
        } catch {
          // Non-fatal
        }
        toast.info("Signed out of this device.");
        router.push(redirectOnLogout);
        router.refresh();
        return;
      }
      setDevices((prev) => prev.filter((d) => d.id !== device.id));
      toast.success(`Removed "${device.deviceName}" from active sessions.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove device.");
    } finally {
      setBusyId(null);
    }
  };

  const handleLogoutAll = async () => {
    const ok = await confirm({
      title: "Log out from all devices?",
      description:
        "Log out from ALL active devices (web browsers and mobile apps)? You will need to sign in again everywhere.",
      confirmLabel: "Log Out Everywhere",
      variant: "danger",
    });
    if (!ok) return;

    setLoggingOutAll(true);
    try {
      const res = await fetch("/api/auth/sessions", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to log out from all devices.");
      }
      try {
        window.localStorage.setItem("geck_auth_logout_at", String(Date.now()));
        if (typeof BroadcastChannel !== "undefined") {
          const ch = new BroadcastChannel("geck-auth-sync");
          ch.postMessage({ type: "LOGOUT_ALL", at: Date.now() });
          ch.close();
        }
      } catch {
        // Non-fatal
      }
      toast.success("Logged out from all active devices.");
      router.push(redirectOnLogout);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to log out from all devices.");
      setLoggingOutAll(false);
    }
  };

  return (
    <section className="rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-lg sm:text-xl font-bold text-foreground">
              Active Devices &amp; Sessions
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Devices currently signed in to your GECK account across web and Android.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadDevices()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary/40 hover:text-primary transition cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-16 rounded-2xl border border-border bg-muted/40 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadDevices()}
            className="shrink-0 font-bold underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : devices.length === 0 ? (
        <p className="text-xs text-muted-foreground">No active device sessions found.</p>
      ) : (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-background overflow-hidden">
          {(typeof limit === "number" && limit > 0 ? devices.slice(0, limit) : devices).map((device) => {
            const isMobile = device.platform === "ANDROID" || device.platform === "IOS";
            const Icon = isMobile ? Smartphone : Laptop;
            return (
              <li
                key={device.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-bold text-foreground">
                        {device.deviceName}
                      </span>
                      {device.isCurrent ? (
                        <span className="rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          This device
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {device.platform}
                      {device.ipAddress ? ` · ${device.ipAddress}` : ""} ·{" "}
                      {formatRelativeTime(device.lastActiveAt)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleRevokeOne(device)}
                  disabled={busyId === device.id || loggingOutAll}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive transition cursor-pointer disabled:opacity-50"
                >
                  {busyId === device.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  <span>{device.isCurrent ? "Sign out" : "Remove"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-muted-foreground">
            {typeof limit === "number" && devices.length > limit
              ? `Showing ${limit} of ${devices.length} active sessions`
              : `${devices.length} active ${devices.length === 1 ? "session" : "sessions"}`}
          </p>
          {viewAllHref && typeof limit === "number" && devices.length > limit ? (
            <Link
              href={viewAllHref}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <span>View All ({devices.length})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => void handleLogoutAll()}
          disabled={loggingOutAll || loading}
          className="inline-flex items-center gap-2 rounded-xl bg-destructive px-4 py-2.5 text-xs font-bold text-destructive-foreground shadow-xs hover:opacity-90 transition cursor-pointer disabled:opacity-50"
        >
          {loggingOutAll ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <LogOut className="h-3.5 w-3.5" />
          )}
          <span>Logout from All Devices</span>
        </button>
      </div>
    </section>
  );
}
