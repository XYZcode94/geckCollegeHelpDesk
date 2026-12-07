"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Search,
  Filter,
  PlusCircle,
  Loader2,
  RefreshCw,
  LogOut,
} from "lucide-react";

interface VisitorLog {
  id: string;
  visitorName: string;
  visitorPhone: string;
  purpose: string;
  whomToMeet: string;
  idProofType: string | null;
  idProofNumber: string | null;
  vehicleNumber: string | null;
  entryTime: string;
  exitTime: string | null;
  status: string;
  gateNumber: string;
}

export default function SecurityVisitorsPage() {
  const [visitors, setVisitors] = useState<VisitorLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showModal, setShowModal] = useState(false);
  const [logging, setLogging] = useState(false);
  const [form, setForm] = useState({
    visitorName: "",
    visitorPhone: "",
    purpose: "",
    whomToMeet: "",
    idProofType: "Aadhar",
    idProofNumber: "",
    vehicleNumber: "",
    gateNumber: "MAIN_GATE",
  });

  const fetchVisitors = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/staff/security/visitors?status=${statusFilter}&query=${encodeURIComponent(query)}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setVisitors(json.data);
      }
    } catch (err) {
      console.error("Failed to load visitors:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisitors();
  }, [statusFilter]);

  const handleCheckout = async (logId: string) => {
    try {
      const res = await fetch("/api/staff/security/visitors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logId }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        fetchVisitors();
      }
    } catch (err) {
      console.error("Failed to check out visitor:", err);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLogging(true);
    try {
      const res = await fetch("/api/staff/security/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setShowModal(false);
        setForm({
          visitorName: "",
          visitorPhone: "",
          purpose: "",
          whomToMeet: "",
          idProofType: "Aadhar",
          idProofNumber: "",
          vehicleNumber: "",
          gateNumber: "MAIN_GATE",
        });
        fetchVisitors();
      }
    } catch (err) {
      console.error("Failed to log visitor:", err);
    } finally {
      setLogging(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Campus Gatehouse Visitor Register</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Issue visitor passes, track vehicles, and check out departures
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setShowModal(true)}
            className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>New Visitor Entry</span>
          </button>
          <button
            onClick={fetchVisitors}
            aria-label="Refresh visitors"
            className="h-11 w-11 sm:h-auto sm:w-auto sm:p-2 inline-flex items-center justify-center rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground shrink-0 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchVisitors()}
            placeholder="Search name, phone, vehicle..."
            className="w-full min-h-11 sm:min-h-0 pl-10 pr-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4 text-muted-foreground hidden sm:block shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto min-h-11 sm:min-h-0 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="INSIDE">Inside Campus</option>
            <option value="CHECKED_OUT">Checked Out</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="py-24 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Loading register...
        </div>
      ) : visitors.length === 0 ? (
        <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
          No visitor logs found.
        </div>
      ) : (
        <>
          {/* Mobile Visitor Cards */}
          <div className="md:hidden space-y-3">
            {visitors.map((v) => (
              <div key={v.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-foreground break-words">{v.visitorName}</div>
                    <div className="font-mono text-muted-foreground">{v.visitorPhone}</div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      v.status === "INSIDE"
                        ? "bg-emerald-500/10 text-emerald-600"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {v.status}
                  </span>
                </div>
                <div className="space-y-0.5 text-muted-foreground">
                  <p>{v.purpose}</p>
                  <p className="font-medium text-foreground">Visiting: {v.whomToMeet}</p>
                  <p className="font-mono text-[11px]">
                    Vehicle: {v.vehicleNumber || "None"} · Entry:{" "}
                    {new Date(v.entryTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <div className="pt-2 border-t border-border">
                  {v.status === "INSIDE" ? (
                    <button
                      onClick={() => handleCheckout(v.id)}
                      className="w-full min-h-11 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold transition cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Check Out</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-muted-foreground block text-center py-1">Departed</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Visitor Table */}
          <div className="hidden md:block rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-border text-muted-foreground bg-muted/20">
                <tr>
                  <th className="p-3.5">Visitor</th>
                  <th className="p-3.5">Contact</th>
                  <th className="p-3.5">Purpose</th>
                  <th className="p-3.5">Visiting</th>
                  <th className="p-3.5">Vehicle</th>
                  <th className="p-3.5">Entry Time</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visitors.map((v) => (
                  <tr key={v.id} className="hover:bg-muted/30 transition">
                    <td className="p-3.5 font-semibold text-foreground">{v.visitorName}</td>
                    <td className="p-3.5 font-mono text-muted-foreground">{v.visitorPhone}</td>
                    <td className="p-3.5 text-muted-foreground">{v.purpose}</td>
                    <td className="p-3.5 font-medium">{v.whomToMeet}</td>
                    <td className="p-3.5 font-mono text-muted-foreground">{v.vehicleNumber || "None"}</td>
                    <td className="p-3.5 text-muted-foreground whitespace-nowrap">
                      {new Date(v.entryTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          v.status === "INSIDE"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {v.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      {v.status === "INSIDE" ? (
                        <button
                          onClick={() => handleCheckout(v.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-background hover:bg-muted text-[11px] font-semibold transition"
                        >
                          <LogOut className="h-3 w-3" />
                          <span>Check Out</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">Departed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        </>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain space-y-4">
            <h3 className="text-sm font-bold">Log Visitor Pass Entry</h3>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Visitor Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rakesh Sharma"
                  value={form.visitorName}
                  onChange={(e) => setForm({ ...form, visitorName: e.target.value })}
                  className="w-full min-h-11 sm:min-h-0 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Mobile Contact *</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 9876543210"
                  value={form.visitorPhone}
                  onChange={(e) => setForm({ ...form, visitorPhone: e.target.value })}
                  className="w-full min-h-11 sm:min-h-0 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Purpose of Visit *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Document Verification / Parent Visit"
                  value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                  className="w-full min-h-11 sm:min-h-0 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Whom to Meet (Staff / Student / Dept) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Registrar Office / Student Roll 23CSE041"
                  value={form.whomToMeet}
                  onChange={(e) => setForm({ ...form, whomToMeet: e.target.value })}
                  className="w-full min-h-11 sm:min-h-0 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-2">
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Vehicle Plate (If any)</label>
                  <input
                    type="text"
                    placeholder="BR-01-AB-1234"
                    value={form.vehicleNumber}
                    onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600 uppercase font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Gate Assigned</label>
                  <select
                    value={form.gateNumber}
                    onChange={(e) => setForm({ ...form, gateNumber: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 px-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600"
                  >
                    <option value="MAIN_GATE">Main Campus Gate</option>
                    <option value="HOSTEL_GATE">Hostel Area Gate</option>
                    <option value="SERVICE_GATE">Service / Rear Gate</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={logging}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 px-4 py-2 sm:py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {logging ? "Logging..." : "Issue Entry Pass"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}