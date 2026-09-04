// src/app/staff/admin/dashboard/page.tsx
import React from "react";
import Link from "next/link";
import { 
  ShieldCheck, 
  Users, 
  FileText, 
  LifeBuoy, 
  ArrowUpRight, 
  Building2, 
  Database,
  Lock
} from "lucide-react";

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-background text-foreground p-6 sm:p-8 space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl border border-border bg-card shadow-xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Master System Authority</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            Administrative Control Console
          </h1>
          <p className="text-xs text-muted-foreground">
            Global oversight of institutional portals, staff role allocations, and escalation queues.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/staff/admin/staff"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:opacity-90 transition"
          >
            <Users className="h-4 w-4" />
            <span>Manage Staff</span>
          </Link>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Personnel</span>
            <Users className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-black text-foreground">24 Active</div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">All departments operational</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Grievances</span>
            <LifeBuoy className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-foreground">8 Escalated</div>
          <p className="text-[11px] text-muted-foreground">Requires administrative review</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Published Notices</span>
            <FileText className="h-4 w-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-foreground">14 Circulars</div>
          <p className="text-[11px] text-muted-foreground">Broadcasted campus-wide</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Database Status</span>
            <Database className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-foreground">Healthy</div>
          <p className="text-[11px] text-muted-foreground">PrismaORM synced & secure</p>
        </div>
      </div>

      {/* Quick Navigation Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        <Link
          href="/staff/admin/staff"
          className="group p-6 rounded-2xl border border-border bg-card hover:border-primary/50 transition shadow-xs space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <Users className="h-5 w-5" />
            </div>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">Staff & Role Provisioning</h2>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Create accounts, update employee credentials, and assign functional roles (HOD, Warden, Registrar).
            </p>
          </div>
        </Link>

        <Link
          href="/staff/admin/notices"
          className="group p-6 rounded-2xl border border-border bg-card hover:border-primary/50 transition shadow-xs space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold">
              <FileText className="h-5 w-5" />
            </div>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">Official Notices & Circulars</h2>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Broadcast administrative announcements, examination schedules, and institutional policy updates.
            </p>
          </div>
        </Link>

        <Link
          href="/staff/admin/complaints"
          className="group p-6 rounded-2xl border border-border bg-card hover:border-primary/50 transition shadow-xs space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
              <LifeBuoy className="h-5 w-5" />
            </div>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">Global Grievance Oversight</h2>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Review escalated student tickets, monitor department resolution times, and audit dispatch logs.
            </p>
          </div>
        </Link>

      </div>

    </div>
  );
}