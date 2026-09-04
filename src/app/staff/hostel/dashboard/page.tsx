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
  Utensils,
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
        setResidents(json.data);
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
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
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
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Hostel & Residence Life Operations
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              {data.staff.role}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {data.staff.fullName} ({data.staff.employeeId}) •{" "}
            {data.staff.hostelScope ? `Scope: ${data.staff.hostelScope}` : "All Campus Hostels"}
          </p>
        </div>

        <button
          onClick={() => {
            fetchOverview();
            fetchResidents();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-semibold hover:bg-muted transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Feeds</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Monitored Hostels</span>
            <Building className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.monitoredHostelsCount}</div>
          <p className="text-[11px] text-muted-foreground">Blocks under jurisdiction</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Resident Inmates</span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.totalResidents}</div>
          <p className="text-[11px] text-muted-foreground">
            Capacity: {data.metrics.totalCapacity || "Open"}
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Pending Complaints</span>
            <LifeBuoy className="h-4 w-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.pendingTicketsCount}</div>
          <p className="text-[11px] text-muted-foreground">Hostel & mess issues</p>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Resolved Issues</span>
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold">{data.metrics.resolvedTicketsCount}</div>
          <p className="text-[11px] text-muted-foreground">Closed tickets</p>
        </div>
      </div>

      {/* Hostel Blocks Overview */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <BedDouble className="h-4 w-4 text-indigo-600" />
          Jurisdiction Hostel Blocks
        </h2>

        {data.hostels.length === 0 ? (
          <div className="p-6 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
            No specific hostel blocks mapped. Operating in general oversight mode.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.hostels.map((h) => (
              <div
                key={h.id}
                className="p-4 rounded-xl border border-border bg-background flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-foreground">{h.name}</h3>
                    <span className="font-mono text-[10px] font-bold bg-muted px-2 py-0.5 rounded">
                      {h.code}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Designated for {h.gender === "MALE" ? "Male Students" : "Female Students"}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border/70 text-xs">
                  <span className="text-muted-foreground">Capacity: {h.capacity} beds</span>
                  <span className="text-[10px] text-indigo-600 font-semibold">{h.wardenName || "Assigned Warden"}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inmate Quick Lookup */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Users className="h-4 w-4 text-indigo-600" />
              Resident Inmate Directory
            </h2>
            <p className="text-xs text-muted-foreground">Verify room allocations and resident details</p>
          </div>

          <form onSubmit={handleSearchResidents} className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={residentQuery}
                onChange={(e) => setResidentQuery(e.target.value)}
                placeholder="Search name, roll no, room..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-border bg-background text-xs outline-none focus:border-indigo-600 w-56"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Search
            </button>
          </form>
        </div>

        {loadingResidents ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-indigo-600" />
            Loading resident records...
          </div>
        ) : residents.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
            No resident records found matching criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border text-muted-foreground bg-muted/20">
                <tr>
                  <th className="p-3">Roll No</th>
                  <th className="p-3">Inmate Name</th>
                  <th className="p-3">Hostel</th>
                  <th className="p-3">Room</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {residents.slice(0, 8).map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30 transition">
                    <td className="p-3 font-mono font-bold text-foreground">{r.rollNo}</td>
                    <td className="p-3 font-semibold text-foreground">{r.fullName}</td>
                    <td className="p-3 text-muted-foreground">{r.hostelName || "Unassigned"}</td>
                    <td className="p-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {r.roomNumber || "TBD"}
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {r.department} (Sem {r.currentSemester})
                    </td>
                    <td className="p-3 text-muted-foreground font-mono">{r.phone || r.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Complaints */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <LifeBuoy className="h-4 w-4 text-indigo-600" />
              Recent Hostel & Mess Grievances
            </h2>
            <p className="text-xs text-muted-foreground">Plumbing, electrical, hygiene, and catering complaints</p>
          </div>
          <Link
            href="/staff/hostel/complaints"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Manage All
          </Link>
        </div>

        {data.recentTickets.length === 0 ? (
          <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
            No active grievances reported for your scope.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border text-muted-foreground bg-muted/20">
                <tr>
                  <th className="p-3">Ticket No</th>
                  <th className="p-3">Student</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Urgency</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.recentTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-muted/30 transition">
                    <td className="p-3 font-mono font-bold text-foreground">{t.ticketNumber}</td>
                    <td className="p-3 font-medium">
                      {t.studentName}{" "}
                      <span className="text-muted-foreground font-mono text-[10px]">({t.rollNumber})</span>
                    </td>
                    <td className="p-3 font-semibold">{t.category}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          t.urgency === "High"
                            ? "bg-rose-500/10 text-rose-600"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {t.urgency}
                      </span>
                    </td>
                    <td className="p-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          t.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-amber-500/10 text-amber-600"
                        }`}
                      >
                        {t.status === "RESOLVED" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        {t.status}
                      </span>
                    </td>
                    <td className="p-3 max-w-xs truncate text-muted-foreground">{t.description}</td>
                    <td className="p-3 text-muted-foreground whitespace-nowrap">
                      {new Date(t.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}