"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  RefreshCw,
  LogOut,
  ShieldCheck,
  UserX,
  Building,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { CreateStaffModal } from "@/components/admin/CreateStaffModal";
import { StaffDirectory } from "@/components/admin/StaffDirectory";
import ActiveDevicesCard from "@/components/ActiveDevicesCard";

interface AdminMetrics {
  totalStaff: number;
  activeStaff: number;
  suspendedStaff: number;
  departmentCount: number;
  systemStatus: string;
}

interface AdminProfile {
  id?: string;
  fullName?: string;
  email?: string;
  role?: string;
}

export default function AdminDashboardPage() {
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [adminEmail, setAdminEmail] = useState<string>("admin@gec.ac.in");
  const [adminRole, setAdminRole] = useState<string>("ROOT");
  const [metrics, setMetrics] = useState<AdminMetrics>({
    totalStaff: 0,
    activeStaff: 0,
    suspendedStaff: 0,
    departmentCount: 0,
    systemStatus: "Checking...",
  });
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("admin_profile");
      if (stored) {
        const parsed: AdminProfile = JSON.parse(stored);
        if (parsed.email) setAdminEmail(parsed.email);
        if (parsed.role) setAdminRole(parsed.role);
      }
    } catch {
      // Keep default root values if localStorage parsing fails
    }
  }, []);

  const fetchMetrics = async () => {
    setLoadingMetrics(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/metrics");
      const data = await res.json();

      if (res.status === 401 || res.status === 403) {
        window.location.href = "/admin/login";
        return;
      }

      if (data.success) {
        setMetrics(data.metrics);
      } else {
        throw new Error(data.message || "Failed to load directory metrics.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to synchronize metrics.");
    } finally {
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, [refreshKey]);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Proceed even if network request fails
    }
    document.cookie = "admin_session=; Max-Age=0; path=/; SameSite=Lax;";
    localStorage.removeItem("admin_profile");
    window.location.href = "/admin/login";
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors selection:bg-primary/20 pb-20">
      {/* Top Console Bar */}
      <header className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent border border-primary/20 text-primary shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-foreground">IAM & Access Governance</h1>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-muted text-muted-foreground font-bold uppercase tracking-wider">
                  {adminRole}
                </span>
              </div>
              <span className="text-xs font-mono text-muted-foreground break-all">{adminEmail}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setIsStaffModalOpen(true)}
              className="flex-1 sm:flex-initial min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:opacity-90 active:scale-[0.98] transition shadow-xs cursor-pointer"
            >
              <UserPlus className="h-4 w-4" />
              <span>Provision Staff</span>
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loadingMetrics}
              aria-label="Refresh console"
              className="h-11 w-11 sm:h-9 sm:w-9 flex items-center justify-center rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer disabled:opacity-50 shrink-0"
              title="Refresh console"
            >
              <RefreshCw className={`h-4 w-4 ${loadingMetrics ? "animate-spin" : ""}`} />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Exit Session"
              className="h-11 sm:h-9 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-card text-xs font-semibold text-muted-foreground hover:text-destructive hover:bg-destructive/10 hover:border-destructive/30 transition cursor-pointer shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Exit Session</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Error Notification */}
        {error && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive flex items-center gap-2.5 shadow-xs font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Directory Health & IAM Metrics */}
        <section className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Personnel</span>
              <p className="mt-1.5 text-2xl sm:text-3xl font-black text-foreground">{loadingMetrics ? "..." : metrics.totalStaff}</p>
            </div>
            <div className="p-2.5 sm:p-3 rounded-xl bg-accent border border-primary/20 text-primary shrink-0">
              <Users className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-card p-4 sm:p-5 shadow-xs flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Active Status</span>
              <p className="mt-1.5 text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">{loadingMetrics ? "..." : metrics.activeStaff}</p>
            </div>
            <div className="p-2.5 sm:p-3 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-card p-4 sm:p-5 shadow-xs flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Suspended</span>
              <p className="mt-1.5 text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400">{loadingMetrics ? "..." : metrics.suspendedStaff}</p>
            </div>
            <div className="p-2.5 sm:p-3 rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20 shrink-0">
              <UserX className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground">Departments</span>
              <p className="mt-1.5 text-2xl sm:text-3xl font-black text-foreground">{loadingMetrics ? "..." : metrics.departmentCount}</p>
            </div>
            <div className="p-2.5 sm:p-3 rounded-xl bg-muted text-muted-foreground border border-border shrink-0">
              <Building className="h-5 w-5" />
            </div>
          </div>
        </section>

        {/* Master Staff Directory Module */}
        <section>
          <StaffDirectory refreshKey={refreshKey} />
        </section>

        {/* Active Admin Devices & Logout All */}
        <section>
          <ActiveDevicesCard redirectOnLogout="/admin/login" />
        </section>
      </main>

      {/* Cascading Provisioning Modal */}
      <CreateStaffModal
        isOpen={isStaffModalOpen}
        onClose={() => setIsStaffModalOpen(false)}
        onStaffCreated={handleRefresh}
      />
    </div>
  );
}