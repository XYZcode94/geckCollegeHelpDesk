"use client";

import React, { useCallback, useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Search,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Inbox,
  Copy,
  Check,
  ArrowUpRight,
  FileText,
} from "lucide-react";

interface Ticket {
  id: string;
  ticketNumber: string;
  studentName?: string;
  rollNumber?: string;
  context: string;
  category: string;
  urgency?: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "RESOLVED" | "REJECTED";
  adminRemarks?: string | null;
  createdAt: string;
}

type QueryType = "ticket" | "roll";

function StatusBadge({ status }: { status: Ticket["status"] }) {
  const config = {
    RESOLVED: {
      label: "Resolved",
      icon: CheckCircle2,
      className:
        "bg-emerald-500/10 text-emerald-600 border-emerald-500/25 dark:text-emerald-400",
    },
    IN_PROGRESS: {
      label: "In Progress",
      icon: Clock3,
      className:
        "bg-primary/10 text-primary border-primary/25",
    },
    REJECTED: {
      label: "Declined",
      icon: XCircle,
      className:
        "bg-destructive/10 text-destructive border-destructive/25",
    },
    PENDING: {
      label: "Pending Review",
      icon: AlertTriangle,
      className:
        "bg-secondary text-secondary-foreground border-border",
    },
  }[status];

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] ${config.className}`}
    >
      <Icon
        className={`h-3.5 w-3.5 ${
          status === "IN_PROGRESS" ? "animate-spin" : ""
        }`}
      />
      {config.label}
    </span>
  );
}

function TicketCard({
  ticket,
  onCopy,
  copied,
}: {
  ticket: Ticket;
  onCopy: (value: string) => void;
  copied: boolean;
}) {
  const formattedDate = new Date(ticket.createdAt).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );

  return (
    <article className="group relative overflow-hidden rounded-[1.4rem] border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40">
      <div className="absolute inset-y-0 left-0 w-1 bg-primary opacity-70 transition-opacity group-hover:opacity-100" />

      <div className="p-5 sm:p-7">
        <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow text-[9px] text-primary">
                Grievance Reference
              </span>

              <span className="h-1 w-1 rounded-full bg-border" />

              <span className="text-[10px] font-semibold text-muted-foreground">
                Filed {formattedDate}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-1.5">
                <span className="font-mono text-xs font-extrabold tracking-tight text-foreground sm:text-sm">
                  {ticket.ticketNumber}
                </span>

                <button
                  type="button"
                  onClick={() => onCopy(ticket.ticketNumber)}
                  aria-label="Copy ticket ID"
                  title="Copy ticket ID"
                  className="text-muted-foreground transition-colors hover:text-primary cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <StatusBadge status={ticket.status} />
            </div>
          </div>

          <div className="hidden sm:grid icon-tile shrink-0">
            <FileText className="h-4.5 w-4.5" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 py-5">
          <span className="rounded-md border border-primary/20 bg-accent px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-accent-foreground">
            {ticket.context || "Campus Grievance"}
          </span>

          <span className="rounded-md border border-border bg-secondary px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-secondary-foreground">
            {ticket.category || "General"}
          </span>

          {ticket.urgency && (
            <span className="rounded-md border border-border bg-background px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
              {ticket.urgency} Priority
            </span>
          )}
        </div>

        <div className="max-w-3xl">
          <span className="eyebrow mb-2 block text-[9px] text-muted-foreground">
            Submitted Concern
          </span>

          <p className="whitespace-pre-wrap break-words text-sm font-medium leading-7 text-foreground">
            {ticket.description}
          </p>
        </div>

        {ticket.adminRemarks && (
          <div className="mt-6 overflow-hidden rounded-xl border border-primary/20 bg-accent/50">
            <div className="flex items-center gap-2 border-b border-primary/10 px-4 py-3">
              <div className="grid h-6 w-6 place-items-center rounded-md bg-primary text-primary-foreground">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </div>

              <span className="eyebrow text-[9px] text-primary">
                Official Update
              </span>
            </div>

            <p className="whitespace-pre-wrap px-4 py-4 text-xs font-medium leading-6 text-accent-foreground sm:text-sm">
              {ticket.adminRemarks}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}

function EmptyState() {
  return (
    <div className="rounded-[1.4rem] border border-dashed border-border bg-card/50 px-6 py-16 text-center">
      <div className="icon-tile mx-auto">
        <Inbox className="h-6 w-6" />
      </div>

      <div className="mx-auto mt-5 max-w-md space-y-2">
        <h3 className="text-lg font-extrabold tracking-tight text-foreground">
          No grievance records found
        </h3>

        <p className="text-sm leading-6 text-muted-foreground">
          We could not find a ticket matching that reference or roll number.
          Check the value and try again.
        </p>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-[1.4rem] border border-border bg-card px-6 py-16 text-center">
      <div className="icon-tile mx-auto">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>

      <div className="mt-5 space-y-1">
        <p className="text-sm font-extrabold text-foreground">
          Checking your grievance records
        </p>

        <p className="text-xs leading-5 text-muted-foreground">
          Connecting to the institutional grievance directory...
        </p>
      </div>
    </div>
  );
}

function TrackContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialTicket = searchParams.get("ticket") || "";
  const initialRoll = searchParams.get("roll") || "";

  const [queryType, setQueryType] = useState<QueryType>(
    initialTicket ? "ticket" : "roll"
  );

  const [searchValue, setSearchValue] = useState(
    initialTicket || initialRoll || ""
  );

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchStatus = useCallback(
    async (
      type: QueryType = queryType,
      value: string = searchValue
    ) => {
      const sanitized = value.trim();

      if (!sanitized) return;

      setLoading(true);
      setSearched(true);

      const params = new URLSearchParams();
      params.set(type === "ticket" ? "ticket" : "roll", sanitized);

      router.replace(`${pathname}?${params.toString()}`, {
        scroll: false,
      });

      try {
        const queryParam =
          type === "ticket"
            ? `ticketNumber=${encodeURIComponent(sanitized)}`
            : `rollNumber=${encodeURIComponent(sanitized)}`;

        const response = await fetch(
          `/api/grievance/track?${queryParam}`
        );

        const data = await response.json();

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
    },
    [pathname, queryType, router, searchValue]
  );

  useEffect(() => {
    if (initialTicket) {
      setQueryType("ticket");
      setSearchValue(initialTicket);
      fetchStatus("ticket", initialTicket);
    } else if (initialRoll) {
      setQueryType("roll");
      setSearchValue(initialRoll);
      fetchStatus("roll", initialRoll);
    }
  }, [initialTicket, initialRoll, fetchStatus]);

  const handleCopy = async (ticketNumber: string) => {
    try {
      await navigator.clipboard.writeText(ticketNumber);
      setCopiedId(ticketNumber);

      window.setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch {
      // Ignore clipboard write restrictions in restricted environments
    }
  };

  const changeQueryType = (type: QueryType) => {
    setQueryType(type);
    setSearchValue("");
    setSearched(false);
    setTickets([]);

    const params = new URLSearchParams();
    params.set(type === "ticket" ? "ticket" : "roll", "");

    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-xs">
        <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative p-5 sm:p-7 lg:p-8">
          <div className="mb-6 max-w-2xl">
            <span className="eyebrow text-[9px] text-primary">
              Ticket Directory
            </span>

            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              Find your grievance
            </h2>

            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
              Enter your roll number or grievance reference to view the latest
              status and administrative updates.
            </p>
          </div>

          <div className="mb-4 inline-flex rounded-xl border border-border bg-secondary p-1">
            <button
              type="button"
              onClick={() => changeQueryType("roll")}
              className={`rounded-lg px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] transition-all cursor-pointer ${
                queryType === "roll"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Roll Number
            </button>

            <button
              type="button"
              onClick={() => changeQueryType("ticket")}
              className={`rounded-lg px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] transition-all cursor-pointer ${
                queryType === "ticket"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Ticket ID
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="group relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />

              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    fetchStatus();
                  }
                }}
                placeholder={
                  queryType === "ticket"
                    ? "Enter ticket ID · TKT-BBFCD1"
                    : "Enter student roll number · 23CSE012"
                }
                className="h-12 w-full rounded-xl border border-input bg-background pl-11 pr-4 font-mono text-xs text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10 sm:text-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => fetchStatus()}
              disabled={loading || !searchValue.trim()}
              className="editorial-button h-12 justify-center rounded-xl px-6 cursor-pointer disabled:pointer-events-none disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary-foreground" />
              ) : (
                <Search className="h-4 w-4" />
              )}

              <span>Track Status</span>
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2 text-[10px] font-semibold text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Secure institutional lookup
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingState />
      ) : searched && tickets.length === 0 ? (
        <EmptyState />
      ) : tickets.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4 px-1">
            <div>
              <span className="eyebrow text-[9px] text-muted-foreground">
                Search Results
              </span>

              <h2 className="mt-1 text-lg font-extrabold tracking-tight text-foreground">
                {tickets.length}{" "}
                {tickets.length === 1 ? "grievance" : "grievances"} found
              </h2>
            </div>

            <span className="hidden text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground sm:block">
              Latest records
            </span>
          </div>

          <div className="space-y-4">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onCopy={handleCopy}
                copied={copiedId === ticket.ticketNumber}
              />
            ))}
          </div>
        </section>
      ) : (
        <div className="rounded-[1.4rem] border border-border bg-card/40 px-6 py-14 text-center">
          <div className="icon-tile mx-auto opacity-80">
            <Search className="h-5 w-5" />
          </div>

          <p className="mt-4 text-sm font-bold text-foreground">
            Search your grievance records
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Your submitted tickets will appear here.
          </p>
        </div>
      )}
    </div>
  );
}

export default function GrievanceTrackingPage() {
  return (
    <div className="home-editorial min-h-screen pb-24">
      <div className="mx-auto max-w-5xl px-4 pt-7 sm:px-6 sm:pt-10 lg:px-8">
        <Link
          href="/student/profile"
          className="text-link border-b-0 pb-0 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-primary" />
          Back to Dashboard
        </Link>

        <header className="relative border-b border-border pb-8 pt-7 sm:pb-10 sm:pt-9">
          <div className="absolute right-0 top-5 hidden text-[clamp(4rem,10vw,8rem)] font-black leading-none tracking-[-0.08em] text-border/40 lg:block select-none pointer-events-none">
            TRACK
          </div>

          <div className="relative max-w-3xl">
            <span className="eyebrow text-primary">
              Student Services / Grievances
            </span>

            <h1 className="display-title mt-3">
              Know where your <span>grievance</span> stands.
            </h1>

            <p className="copy mt-4 max-w-2xl">
              Follow every submitted concern from initial review through
              resolution. Use your ticket reference or student roll number to
              access the latest institutional update.
            </p>
          </div>

          <div className="relative mt-6">
            <Link
              href="/student/grievances/new"
              className="editorial-button"
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              File New Grievance
            </Link>
          </div>
        </header>

        <main className="pt-8">
          <Suspense
            fallback={
              <div className="flex flex-col items-center justify-center py-20">
                <div className="icon-tile">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>

                <p className="mt-4 text-xs font-mono text-muted-foreground">
                  Loading grievance portal...
                </p>
              </div>
            }
          >
            <TrackContent />
          </Suspense>
        </main>
      </div>
    </div>
  );
}