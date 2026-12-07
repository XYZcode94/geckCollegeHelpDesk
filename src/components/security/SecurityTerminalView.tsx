"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import { VisitorCheckInModal } from "@/components/security/VisitorCheckInModal";
import { IncidentReportModal } from "@/components/security/IncidentReportModal";
import {
  Users,
  ShieldAlert,
  ArrowRightLeft,
  Search,
  UserCheck,
  Clock,
  Car,
  Shield,
  Plus,
  LogOut,
  AlertTriangle,
} from "lucide-react";
import type {
  SecurityMetrics,
  VisitorLogItem,
  SecurityIncidentItem,
} from "@/types/security";

interface Props {
  initialMetrics: SecurityMetrics;
  initialVisitors: VisitorLogItem[];
  initialIncidents: SecurityIncidentItem[];
}

export function SecurityTerminalView({
  initialMetrics,
  initialVisitors,
  initialIncidents,
}: Props) {
  const [metrics, setMetrics] = useState<SecurityMetrics>(initialMetrics);
  const [visitors, setVisitors] = useState<VisitorLogItem[]>(initialVisitors);
  const [incidents, setIncidents] = useState<SecurityIncidentItem[]>(initialIncidents);

  const [activeTab, setActiveTab] = useState<"visitors" | "incidents">("visitors");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [checkingOutId, setCheckingOutId] = useState<string | null>(null);

  // Optimistic handler after check-in
  const handleCheckInSuccess = (newVisitor: VisitorLogItem) => {
    setVisitors((prev) => [newVisitor, ...prev]);
    setMetrics((prev) => ({
      ...prev,
      activeVisitorsCount: prev.activeVisitorsCount + 1,
      todayTotalEntries: prev.todayTotalEntries + 1,
    }));
  };

  // Optimistic handler after incident creation
  const handleIncidentSuccess = (newIncident: SecurityIncidentItem) => {
    setIncidents((prev) => [newIncident, ...prev]);
    setMetrics((prev) => ({
      ...prev,
      openIncidentsCount: prev.openIncidentsCount + 1,
    }));
  };

  // Egress checkout action
  const handleCheckOut = async (logId: string) => {
    setCheckingOutId(logId);
    try {
      const res = await fetcher<{ success: boolean; data: VisitorLogItem }>(
        "/api/staff/security/visitors",
        {
          method: "PATCH",
          body: JSON.stringify({ logId }),
        }
      );

      setVisitors((prev) =>
        prev.map((v) => (v.id === logId ? { ...v, ...res.data } : v))
      );
      setMetrics((prev) => ({
        ...prev,
        activeVisitorsCount: Math.max(0, prev.activeVisitorsCount - 1),
      }));
    } catch (err) {
      console.error("Failed to checkout visitor:", err);
    } finally {
      setCheckingOutId(null);
    }
  };

  const filteredVisitors = visitors.filter((v) => {
    const q = searchQuery.toLowerCase();
    return (
      v.visitorName.toLowerCase().includes(q) ||
      v.visitorPhone.includes(q) ||
      v.whomToMeet.toLowerCase().includes(q) ||
      (v.vehicleNumber && v.vehicleNumber.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Metric Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Visitors Inside Campus
              </span>
              <p className="text-2xl font-black text-slate-900">{metrics.activeVisitorsCount}</p>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
              <ArrowRightLeft className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Today's Total Gate Transit
              </span>
              <p className="text-2xl font-black text-slate-900">{metrics.todayTotalEntries}</p>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Active Security Alerts
              </span>
              <p className="text-2xl font-black text-rose-600">{metrics.openIncidentsCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Terminal Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 border-b border-slate-200 pb-4">
        <div className="flex overflow-x-auto max-w-full bg-slate-100 p-1 rounded-xl text-xs font-bold gap-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("visitors")}
            className={`min-h-10 sm:min-h-0 px-3.5 sm:px-4 py-2 rounded-lg transition cursor-pointer shrink-0 ${
              activeTab === "visitors"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Visitor Logs ({visitors.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("incidents")}
            className={`min-h-10 sm:min-h-0 px-3.5 sm:px-4 py-2 rounded-lg transition cursor-pointer shrink-0 ${
              activeTab === "incidents"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Incident Feed ({incidents.length})
          </button>
        </div>

        <div className="flex flex-col min-[380px]:flex-row items-stretch min-[380px]:items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setShowIncidentModal(true)}
            className="flex-1 sm:flex-initial justify-center h-11 sm:h-10 px-4 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>Report Incident</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCheckInModal(true)}
            className="flex-1 sm:flex-initial justify-center h-11 sm:h-10 px-4 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[3] shrink-0" />
            <span>New Visitor Entry</span>
          </button>
        </div>
      </div>

      {/* Visitor Transit Tab */}
      {activeTab === "visitors" && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by visitor name, phone, vehicle, or host..."
              className="w-full h-11 sm:h-10 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Mobile Visitor Cards */}
          <div className="md:hidden space-y-3">
            {filteredVisitors.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white py-12 px-4 text-center text-slate-400 text-xs shadow-xs">
                No visitor records matching current query.
              </div>
            ) : (
              filteredVisitors.map((log) => (
                <div key={log.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 break-words">{log.visitorName}</div>
                      <div className="font-mono text-slate-500 text-[11px]">{log.visitorPhone}</div>
                    </div>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border shrink-0 ${
                        log.status === "INSIDE"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-600 border-slate-300"
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800 block">{log.purpose}</span>
                    <span className="text-[11px] text-slate-500">To meet: <strong>{log.whomToMeet}</strong></span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      {log.vehicleNumber ? `🚗 ${log.vehicleNumber}` : "On Foot"} · {log.gateNumber.replace(/_/g, " ")}
                    </span>
                    <span className="font-mono text-slate-600">
                      In:{" "}
                      {new Date(log.entryTime).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-100">
                    {log.status === "INSIDE" ? (
                      <button
                        type="button"
                        disabled={checkingOutId === log.id}
                        onClick={() => handleCheckOut(log.id)}
                        className="w-full min-h-11 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer disabled:opacity-50"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Check Out</span>
                      </button>
                    ) : (
                      <span className="text-[11px] font-mono text-slate-400 block text-center py-1">
                        Departed{" "}
                        {log.exitTime
                          ? new Date(log.exitTime).toLocaleTimeString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Visitor Table */}
          <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left border-collapse text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-3.5 px-4">Visitor Details</th>
                    <th className="py-3.5 px-4">Purpose & Host</th>
                    <th className="py-3.5 px-4">Vehicle / Gate</th>
                    <th className="py-3.5 px-4">Entry Time</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Gate Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVisitors.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400">
                        No visitor records matching current query.
                      </td>
                    </tr>
                  ) : (
                    filteredVisitors.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{log.visitorName}</div>
                          <div className="font-mono text-slate-500 text-[11px]">{log.visitorPhone}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-800 block">{log.purpose}</span>
                          <span className="text-[11px] text-slate-500">To meet: <strong>{log.whomToMeet}</strong></span>
                        </td>
                        <td className="py-3.5 px-4">
                          {log.vehicleNumber ? (
                            <div className="font-mono font-bold text-indigo-600 flex items-center gap-1">
                              <Car className="h-3 w-3" />
                              <span>{log.vehicleNumber}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 font-mono text-[11px]">On Foot</span>
                          )}
                          <span className="text-[10px] text-slate-400 block font-semibold">
                            {log.gateNumber.replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">
                          {new Date(log.entryTime).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                              log.status === "INSIDE"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-slate-100 text-slate-600 border-slate-300"
                            }`}
                          >
                            {log.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {log.status === "INSIDE" ? (
                            <button
                              type="button"
                              disabled={checkingOutId === log.id}
                              onClick={() => handleCheckOut(log.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-slate-200 text-slate-700 font-bold text-[11px] transition cursor-pointer disabled:opacity-50"
                            >
                              <LogOut className="h-3 w-3" />
                              <span>Check Out</span>
                            </button>
                          ) : (
                            <span className="text-[11px] font-mono text-slate-400">
                              Departed{" "}
                              {log.exitTime
                                ? new Date(log.exitTime).toLocaleTimeString("en-US", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : ""}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Incident Log Tab */}
      {activeTab === "incidents" && (
        <>
          {/* Mobile Incident Cards */}
          <div className="md:hidden space-y-3">
            {incidents.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white py-12 px-4 text-center text-slate-400 text-xs shadow-xs">
                No security incidents logged on campus.
              </div>
            ) : (
              incidents.map((incident) => (
                <div key={incident.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-rose-600">{incident.incidentNumber}</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          incident.severity === "CRITICAL"
                            ? "bg-rose-100 text-rose-800"
                            : incident.severity === "HIGH"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {incident.severity}
                      </span>
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border border-slate-300 bg-slate-50 text-slate-700">
                        {incident.status}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 break-words">{incident.title}</div>
                    <div className="text-[11px] text-slate-500">{incident.location}</div>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                    <span className="font-medium text-slate-800">{incident.reportedBy?.fullName || "Security Post"}</span>
                    <span className="font-mono">
                      {new Date(incident.createdAt).toLocaleString("en-US", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Incident Table */}
          <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Incident ID</th>
                  <th className="py-3.5 px-4">Summary & Location</th>
                  <th className="py-3.5 px-4">Severity</th>
                  <th className="py-3.5 px-4">Reported By</th>
                  <th className="py-3.5 px-4">Time Logged</th>
                  <th className="py-3.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {incidents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No security incidents logged on campus.
                    </td>
                  </tr>
                ) : (
                  incidents.map((incident) => (
                    <tr key={incident.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-rose-600">
                        {incident.incidentNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{incident.title}</div>
                        <div className="text-[11px] text-slate-500">{incident.location}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            incident.severity === "CRITICAL"
                              ? "bg-rose-100 text-rose-800"
                              : incident.severity === "HIGH"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {incident.severity}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        {incident.reportedBy?.fullName || "Security Post"}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">
                        {new Date(incident.createdAt).toLocaleString("en-US", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border border-slate-300 bg-slate-50 text-slate-700">
                          {incident.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Ingress Modal */}
      {showCheckInModal && (
        <VisitorCheckInModal
          onSuccess={handleCheckInSuccess}
          onClose={() => setShowCheckInModal(false)}
        />
      )}

      {/* Incident Modal */}
      {showIncidentModal && (
        <IncidentReportModal
          onSuccess={handleIncidentSuccess}
          onClose={() => setShowIncidentModal(false)}
        />
      )}
    </div>
  );
}