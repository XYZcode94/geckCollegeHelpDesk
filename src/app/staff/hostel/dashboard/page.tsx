"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building,
  Users,
  LifeBuoy,
  BedDouble,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  ArrowUpRight,
  Shield,
  Search,
} from "lucide-react";

interface HostelOverview {
  staff: {
    fullName: string;
    employeeId: string;
    designation: string;
    role: string;
    hostelScope: string | null;
  };
  metrics: {
    monitoredHostelsCount: number;
    totalCapacity: number;
    totalResidents: number;
    pendingTicketsCount: number;
    resolvedTicketsCount: number;
  };
  hostels: Array<{
    id: string;
    code: string;
    name: string;
    gender: string;
    capacity: number;
    wardenName: string | null;
  }>;
  recentTickets: Array<{
    id: string;
    ticketNumber: string;
    studentName: string;
    rollNumber: string;
    category: string;
    urgency: string;
    status: string;
    description: string;
    createdAt: string;
  }>;
}

interface Resident {
  id: string;
  rollNo: string;
  fullName: string;
  email: string;
  phone: string | null;
  hostelName: string | null;
  roomNumber: string | null;
  department: string;
  currentSemester: number;
}

export default function HostelDashboardPage() {
  const [data, setData] = useState<HostelOverview | null>(null);
  const [residents, setResidents] = useState<Resident[]>([]);
  const [loading, setLoading] = useState(true);
  const [residentQuery, setResidentQuery] = useState("");
  const [loadingResidents, setLoadingResidents] = useState(false);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/hostel/overview");
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to load hostel overview:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchResidents = async () => {
    try {
      setLoadingResidents(true);
      const q = residentQuery ? `?query=${encodeURIComponent(residentQuery)}` : "";
      const res = await fetch(`/api/staff/hostel/residents${q}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setResidents(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load residents:", err);
    } finally {
      setLoadingResidents(false);
    }
  };

  useEffect(() => {
    fetchOverview();
    fetchResidents();
  }, []);

  const handleSearchResidents = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResidents();
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-xs text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
        Loading hostel operations center...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Hostel overview could not be loaded. Please ensure an active Warden or Hostel assignment exists.
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 pb-16">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <div className="flex items-center gap-1.5 text-primary text-[10px] font-mono uppercase tracking-widest font-extrabold">
                <Building className="h-3.5 w-3.5 shrink-0" />
                <span>Hostel & Residence Life Directorate</span>
              </div>
              <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-extrabold uppercase tracking-wider bg-accent text-accent-foreground border border-primary/25">
                {data.staff.role}
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Residential Operations & Wardenship
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium break-words">
              {data.staff.fullName} ({data.staff.employeeId}) •{" "}
              {data.staff.hostelScope ? `Jurisdiction: ${data.staff.hostelScope}` : "Campus-wide Residential Coverage"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              fetchOverview();
              fetchResidents();
            }}
            className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-muted/60 text-xs font-bold text-foreground hover:bg-muted transition cursor-pointer shadow-xs shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5 text-primary" />
            <span>Refresh Feeds</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Monitored Blocks</span>
            <Building className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{data.metrics.monitoredHostelsCount}</div>
          <p className="text-[11px] text-muted-foreground">Active jurisdiction blocks</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Resident Inmates</span>
            <Users className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{data.metrics.totalResidents}</div>
          <p className="text-[11px] text-muted-foreground">
            Total Rated Capacity: {data.metrics.totalCapacity || "Open"}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Pending Inquiries</span>
            <LifeBuoy className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{data.metrics.pendingTicketsCount}</div>
          <p className="text-[11px] text-muted-foreground">Room, utility & mess tickets</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Resolved Issues</span>
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-black tracking-tight text-foreground">{data.metrics.resolvedTicketsCount}</div>
          <p className="text-[11px] text-muted-foreground">Closed residential work orders</p>
        </div>
      </div>

      {/* Hostel Blocks Overview */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
          <BedDouble className="h-4 w-4 text-primary" />
          <span>Jurisdiction Hostel Blocks</span>
        </h2>

        {data.hostels.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-2xl text-center text-xs text-muted-foreground">
            No specific hostel blocks mapped to this staff scope. Operating in general oversight mode.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.hostels.map((h) => (
              <div
                key={h.id}
                className="p-4 sm:p-5 rounded-xl border border-border bg-background flex flex-col justify-between gap-4 shadow-2xs hover:border-primary/40 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-foreground">{h.name}</h3>
                    <span className="font-mono text-[10px] font-extrabold bg-muted px-2 py-0.5 rounded border border-border shrink-0">
                      {h.code}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Designated for {h.gender === "MALE" ? "Male Students" : "Female Students"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border text-xs font-mono">
                  <span className="text-muted-foreground">Capacity: {h.capacity} beds</span>
                  <span className="text-primary font-bold">{h.wardenName || "Assigned Warden"}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inmate Quick Directory */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <span>Resident Inmate Directory</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">Verified room allotments and student contact ledger</p>
          </div>

          <form onSubmit={handleSearchResidents} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={residentQuery}
                onChange={(e) => setResidentQuery(e.target.value)}
                placeholder="Search name, roll no, room..."
                className="w-full sm:w-56 min-h-11 sm:min-h-0 pl-9 pr-3 py-2 sm:py-1.5 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary shadow-inner"
              />
            </div>
            <button
              type="submit"
              className="min-h-11 sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition cursor-pointer shadow-xs shrink-0"
            >
              Search
            </button>
          </form>
        </div>

        {loadingResidents ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
            Loading resident records...
          </div>
        ) : residents.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-2xl text-center text-xs text-muted-foreground">
            No resident records found matching criteria.
          </div>
        ) : (
          <>
            {/* Mobile Resident Cards */}
            <div className="md:hidden space-y-3">
              {residents.slice(0, 10).map((r) => (
                <div key={r.id} className="rounded-xl border border-border bg-background p-4 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono font-bold text-primary">{r.rollNo}</p>
                      <p className="font-semibold text-foreground break-words">{r.fullName}</p>
                    </div>
                    <span className="font-mono font-bold text-foreground bg-muted px-2 py-0.5 rounded border border-border shrink-0">
                      Room {r.roomNumber || "TBD"}
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground space-y-0.5">
                    <p>{r.hostelName || "Unassigned"}</p>
                    <p>{r.department} (Sem {r.currentSemester})</p>
                    <p className="font-mono break-all pt-0.5">{r.phone || r.email}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Resident Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs border-collapse">
                <thead className="border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground bg-muted/30">
                  <tr>
                    <th className="py-3 px-4">Roll No</th>
                    <th className="py-3 px-4">Inmate Name</th>
                    <th className="py-3 px-4">Hostel</th>
                    <th className="py-3 px-4">Room</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Contact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {residents.slice(0, 10).map((r) => (
                    <tr key={r.id} className="hover:bg-muted/30 transition">
                      <td className="py-3 px-4 font-mono font-bold text-primary">{r.rollNo}</td>
                      <td className="py-3 px-4 font-semibold text-foreground">{r.fullName}</td>
                      <td className="py-3 px-4 text-muted-foreground">{r.hostelName || "Unassigned"}</td>
                      <td className="py-3 px-4 font-mono font-bold text-foreground">{r.roomNumber || "TBD"}</td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {r.department} (Sem {r.currentSemester})
                      </td>
                      <td className="py-3 px-4 text-muted-foreground font-mono text-[11px]">{r.phone || r.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Recent Complaints */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <LifeBuoy className="h-4 w-4 text-primary" />
              <span>Recent Residential & Mess Grievances</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">Plumbing, electrical, hygiene, and catering complaints</p>
          </div>
          <Link
            href="/staff/hostel/complaints"
            className="text-xs font-bold text-primary hover:underline self-start sm:self-auto py-1"
          >
            Manage All Grievances →
          </Link>
        </div>

        {data.recentTickets.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-2xl text-center text-xs text-muted-foreground">
            No active grievances reported for your scope.
          </div>
        ) : (
          <>
            {/* Mobile Recent Grievance Cards */}
            <div className="md:hidden space-y-3">
              {data.recentTickets.map((t) => (
                <div key={t.id} className="rounded-xl border border-border bg-background p-4 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-primary">{t.ticketNumber}</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-extrabold uppercase ${
                          t.urgency.toUpperCase() === "HIGH" || t.urgency.toUpperCase() === "CRITICAL"
                            ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                            : "bg-muted text-muted-foreground border border-border"
                        }`}
                      >
                        {t.urgency}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          t.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                        }`}
                      >
                        {t.status === "RESOLVED" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        <span>{t.status}</span>
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">
                      {t.studentName}{" "}
                      <span className="text-muted-foreground font-mono text-[10px]">({t.rollNumber})</span>
                    </p>
                    <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">{t.category}</p>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{t.description}</p>
                  <p className="text-muted-foreground font-mono text-[11px]" suppressHydrationWarning>
                    {new Date(t.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>

            {/* Desktop Recent Grievance Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs border-collapse">
                <thead className="border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground bg-muted/30">
                  <tr>
                    <th className="py-3 px-4">Ticket No</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Urgency</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.recentTickets.map((t) => (
                    <tr key={t.id} className="hover:bg-muted/30 transition">
                      <td className="py-3 px-4 font-mono font-bold text-primary">{t.ticketNumber}</td>
                      <td className="py-3 px-4 font-medium text-foreground">
                        {t.studentName}{" "}
                        <span className="text-muted-foreground font-mono text-[10px]">({t.rollNumber})</span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-foreground">{t.category}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-extrabold uppercase ${
                            t.urgency.toUpperCase() === "HIGH" || t.urgency.toUpperCase() === "CRITICAL"
                              ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                              : "bg-muted text-muted-foreground border border-border"
                          }`}
                        >
                          {t.urgency}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                            t.status === "RESOLVED"
                              ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                              : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                          }`}
                        >
                          {t.status === "RESOLVED" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                          <span>{t.status}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 max-w-xs truncate text-muted-foreground">{t.description}</td>
                      <td
                        className="py-3 px-4 text-muted-foreground whitespace-nowrap font-mono text-[11px]"
                        suppressHydrationWarning
                      >
                        {new Date(t.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}