"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, usePathname } from "next/navigation";
import { 
  ArrowLeft, 
  Search, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Building2, 
  Calendar,
  Loader2,
  LogIn
} from "lucide-react";

interface Ticket {
  id: string;
  ticketNumber: string;
  studentName: string;
  rollNumber: string;
  context: string;
  category: string;
  urgency: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "RESOLVED" | "REJECTED";
  adminRemarks?: string;
  createdAt: string;
}

function TrackContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialTicket = searchParams.get("ticket") || "";

  const [queryType, setQueryType] = useState<"ticket" | "roll">(initialTicket ? "ticket" : "roll");
  const [searchValue, setSearchValue] = useState(initialTicket);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Preserve the exact search parameter for the return URL
  const currentPathWithParams = searchValue.trim()
    ? `${pathname}?${queryType === "ticket" ? "ticket" : "roll"}=${encodeURIComponent(searchValue)}`
    : pathname;

  const fetchStatus = async (type = queryType, val = searchValue) => {
    if (!val.trim()) return;
    setLoading(true);
    setSearched(true);

    try {
      const param = type === "ticket" ? `ticketNumber=${encodeURIComponent(val)}` : `rollNumber=${encodeURIComponent(val)}`;
      const res = await fetch(`/api/grievance/track?${param}`);
      const data = await res.json();

      if (data.success) {
        setTickets(data.tickets);
      } else {
        setTickets([]);
      }
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialTicket) {
      fetchStatus("ticket", initialTicket);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTicket]);

  const getStatusBadge = (status: Ticket["status"]) => {
    switch (status) {
      case "RESOLVED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Resolved
          </span>
        );
      case "IN_PROGRESS":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <Clock className="h-3.5 w-3.5" />
            Under Review
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1 text-xs font-bold text-destructive border border-destructive/20">
            <XCircle className="h-3.5 w-3.5" />
            Declined
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <AlertTriangle className="h-3.5 w-3.5" />
            Pending Action
          </span>
        );
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8 space-y-8">
      {/* Query Selector Tabs */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setQueryType("roll"); setSearchValue(""); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                queryType === "roll"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              Track by Student Roll No.
            </button>
            <button
              onClick={() => { setQueryType("ticket"); setSearchValue(""); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                queryType === "ticket"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              Track by Unique Ticket ID
            </button>
          </div>

          <Link
            href={`/student/login?from=${encodeURIComponent(currentPathWithParams)}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Student Dashboard Login</span>
          </Link>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchStatus()}
              placeholder={
                queryType === "ticket"
                  ? "Enter Unique Reference (e.g. GRV-2026-A8F9)"
                  : "Enter Student Roll Number (e.g. 23EC104)"
              }
              className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <button
            onClick={() => fetchStatus()}
            disabled={loading}
            className="rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-1.5 shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            <span>Lookup</span>
          </button>
        </div>
      </div>

      {/* Results Section */}
      {loading ? (
        <div className="text-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-3" />
          <p className="text-xs text-muted-foreground">Querying centralized grievance records...</p>
        </div>
      ) : searched && tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground space-y-2">
          <AlertTriangle className="h-8 w-8 mx-auto opacity-40 text-amber-500" />
          <h3 className="text-sm font-bold text-foreground">No Tickets Found</h3>
          <p className="text-xs">No grievance submission corresponds to this reference or roll number.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm transition-all space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-extrabold text-foreground bg-muted px-2.5 py-0.5 rounded-lg border border-border">
                      {t.ticketNumber}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      • {t.studentName} ({t.rollNumber})
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground pt-1">
                    <span className="flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-primary" />
                      {t.context}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(t.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                {getStatusBadge(t.status)}
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                  Reported Issue:
                </span>
                <p className="text-xs text-foreground leading-relaxed bg-muted/20 p-3 rounded-xl border border-border">
                  {t.description}
                </p>
              </div>

              {t.adminRemarks && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary block">
                    Administrative Action & Resolution Notes:
                  </span>
                  <p className="text-xs text-foreground leading-relaxed">
                    {t.adminRemarks}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function GrievanceTrackingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors">
      <section className="border-b border-border bg-card py-12 transition-colors">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/campus"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Campus
          </Link>

          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-bold text-primary uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Student Support Portal
            </span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Grievance & Issue Tracking
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Monitor real-time resolution stages, committee remarks, and redressal updates.
          </p>
        </div>
      </section>

      <Suspense fallback={
        <div className="text-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
        </div>
      }>
        <TrackContent />
      </Suspense>
    </div>
  );
}