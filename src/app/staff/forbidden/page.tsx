import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";

export default function StaffForbiddenPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full rounded-3xl border border-border bg-card p-6 sm:p-8 text-center space-y-5 shadow-xl">
        <div className="h-14 w-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 mx-auto">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">Access Restricted</h1>
          <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
            Your staff account does not possess the institutional privileges required to view this operations desk.
          </p>
        </div>
        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 text-xs font-bold">
          <Link
            href="/staff/dashboard"
            className="w-full sm:w-auto min-h-11 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition flex items-center justify-center gap-2"
          >
            <Home className="h-3.5 w-3.5" />
            <span>My Workspace</span>
          </Link>
          <Link
            href="/"
            className="w-full sm:w-auto min-h-11 px-4 py-2.5 rounded-xl border border-border bg-muted hover:bg-muted/80 text-foreground transition flex items-center justify-center gap-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Public Portal</span>
          </Link>
        </div>
      </div>
    </div>
  );
}