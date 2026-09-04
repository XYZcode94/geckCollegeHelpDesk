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

interface AdminMetrics {
  totalStaff: number;
  activeStaff: number;
  suspendedStaff: number;
  departmentCount: number;
  systemStatus: string;
}

export default function AdminDashboardPage() {
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [metrics, setMetrics] = useState<AdminMetrics>({
    totalStaff: 0,
    activeStaff: 0,
    suspendedStaff: 0,
    departmentCount: 0,
    systemStatus: "Checking...",
  });
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
      // Allow client logout to finish even if endpoint is unreachable
    }
    document.cookie = "admin_session=; Max-Age=0; path=/; SameSite=Lax;";
    localStorage.removeItem("admin_profile");
    window.location.href = "/admin/login";
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors selection:bg-primary/20 pb-20">
      
      {/* Top Console Bar */}
      <header className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-foreground">IAM & Access Governance</h1>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-muted text-muted-foreground font-semibold">ROOT</span>
              </div>
              <span className="text-xs font-mono text-muted-foreground">admin@gec.ac.in</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setIsStaffModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 active:scale-[0.98] transition shadow-xs cursor-pointer"
            >
              <UserPlus className="h-4 w-4" />
              <span>Provision Staff</span>
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loadingMetrics}
              className="p-2 rounded-xl border border-border bg-muted/30 hover:bg-muted text-muted-foreground transition cursor-pointer disabled:opacity-50"
              title="Refresh console"
            >
              <RefreshCw className={`h-4 w-4 ${loadingMetrics ? "animate-spin" : ""}`} />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-muted/20 text-xs font-semibold text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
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
          <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-xs text-destructive flex items-center gap-2.5 shadow-xs">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* Directory Health & IAM Metrics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Personnel</span>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-foreground">{loadingMetrics ? "..." : metrics.totalStaff}</p>
            </div>
            <div className="p-3 rounded-xl bg-primary/10 text-primary">
              <Users className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-card p-5 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Active Status</span>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{loadingMetrics ? "..." : metrics.activeStaff}</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-card p-5 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">Suspended</span>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400">{loadingMetrics ? "..." : metrics.suspendedStaff}</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600">
              <UserX className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Departments</span>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-foreground">{loadingMetrics ? "..." : metrics.departmentCount}</p>
            </div>
            <div className="p-3 rounded-xl bg-muted text-muted-foreground">
              <Building className="h-5 w-5" />
            </div>
          </div>
        </section>

        {/* Master Staff Directory Module */}
        <section>
          <StaffDirectory refreshKey={refreshKey} />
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