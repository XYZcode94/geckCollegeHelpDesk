"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, usePathname } from "next/navigation";
import { BackToHome } from "@/components/navigation/BackToHome";
import { 
  Search, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Building2, 
  Calendar,
  Loader2,
  LogIn,
  Ticket as TicketIcon,
  Sparkles,
  Inbox,
  User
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

  const currentPathWithParams = searchValue.trim()
    ? `${pathname}?${queryType === "ticket" ? "ticket" : "roll"}=${encodeURIComponent(searchValue)}`
    : pathname;

  const fetchStatus = async (type = queryType, val = searchValue) => {
    if (!val.trim()) return;
    setLoading(true);
    setSearched(true);

    try {
      const param = type === "ticket" 
        ? `ticketNumber=${encodeURIComponent(val)}` 
        : `rollNumber=${encodeURIComponent(val)}`;
      const res = await fetch(`/api/grievance/track?${param}`);
      const data = await res.json();

      if (data.success && Array.isArray(data.tickets)) {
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
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Resolved
          </span>
        );
      case "IN_PROGRESS":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-500/10 px-2.5 py-0.5 text-xs font-bold text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <Clock className="h-3.5 w-3.5" />
            Under Review
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-destructive/10 px-2.5 py-0.5 text-xs font-bold text-destructive border border-destructive/20">
            <XCircle className="h-3.5 w-3.5" />
            Declined
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <AlertTriangle className="h-3.5 w-3.5" />
            Pending Action
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Query Selector Tabs & Search Box */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/40 border border-border/80">
            <button
              type="button"
              onClick={() => { setQueryType("roll"); setSearchValue(""); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                queryType === "roll"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Track by Roll No.
            </button>
            <button
              type="button"
              onClick={() => { setQueryType("ticket"); setSearchValue(""); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                queryType === "ticket"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Track by Ticket ID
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
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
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
              className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2 text-xs sm:text-sm text-foreground focus:border-primary focus:outline-none transition-all placeholder:text-muted-foreground/60"
            />
          </div>
          <button
            type="button"
            onClick={() => fetchStatus()}
            disabled={loading}
            className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            <span>Lookup</span>
          </button>
        </div>
      </div>

      {/* Results Section */}
      {loading ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground space-y-3">
          <Loader2 className="h-7 w-7 animate-spin text-primary mx-auto" />
          <p className="text-xs sm:text-sm font-medium">Querying centralized grievance repository...</p>
        </div>
      ) : searched && tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center text-muted-foreground space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-muted border border-border flex items-center justify-center mx-auto text-muted-foreground/60">
            <Inbox className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-bold text-foreground">No Tickets Found</h3>
          <p className="text-xs max-w-sm mx-auto">
            No grievance submission corresponds to this reference identifier or student roll number.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((t) => (
            <article
              key={t.id}
              className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs hover:border-primary/40 transition-all space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs sm:text-sm font-black text-foreground bg-muted px-2.5 py-0.5 rounded-md border border-border">
                      {t.ticketNumber}
                    </span>
                    <span className="text-xs font-semibold text-foreground">
                      {t.studentName}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      ({t.rollNumber})
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground pt-0.5">
                    <span className="flex items-center gap-1">
                      <Building2 className="h-3 w-3 text-primary" />
                      {t.context}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="h-3 w-3" />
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
                <p className="text-xs sm:text-sm text-foreground leading-relaxed bg-muted/20 p-3.5 rounded-xl border border-border whitespace-pre-wrap">
                  {t.description}
                </p>
              </div>

              {t.adminRemarks && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary block">
                    Administrative Action & Resolution Notes:
                  </span>
                  <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">
                    {t.adminRemarks}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function GrievanceTrackingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* ── 1. Unified Institutional Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          
          <BackToHome currentPage="Grievance Redressal Tracking" />

          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                <ShieldCheck className="h-3 w-3" />
                Student Redressal Desk
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-muted border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground font-mono">
                Real-time Status Tracking
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
              Grievance & Redressal Tracking
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
              Monitor real-time resolution stages, committee remarks, and administrative updates for your submitted campus queries.
            </p>
          </div>

        </div>
      </header>

      {/* ── 2. Content ── */}
      <main className="mx-auto max-w-4xl px-4 pt-8 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="text-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
            </div>
          }
        >
          <TrackContent />
        </Suspense>
      </main>
    </div>
  );
}