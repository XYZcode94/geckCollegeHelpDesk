"use client";

import React, { useState } from "react";
import { FacilityStatusModal } from "@/components/lab/FacilityStatusModal";
import { LabFaultReportModal } from "@/components/lab/LabFaultReportModal";
import { TicketResolutionModal } from "@/components/grievance/TicketResolutionModal";
import {
  Wrench,
  ShieldAlert,
  Search,
  CheckCircle2,
  Clock,
  Layers,
  Cpu,
  Plus,
  AlertTriangle,
  Building,
} from "lucide-react";
import type {
  CampusFacilityItem,
  LabTechnicianProfile,
  LabMetrics,
  LabFaultTicket,
} from "@/types/lab-facility";

interface Props {
  staff: LabTechnicianProfile;
  initialMetrics: LabMetrics;
  initialFacilities: CampusFacilityItem[];
  initialTickets: LabFaultTicket[];
}

export function LabDeskView({
  staff,
  initialMetrics,
  initialFacilities,
  initialTickets,
}: Props) {
  const [metrics, setMetrics] = useState<LabMetrics>(initialMetrics);
  const [facilities, setFacilities] = useState<CampusFacilityItem[]>(initialFacilities);
  const [tickets, setTickets] = useState<LabFaultTicket[]>(initialTickets);

  const [activeTab, setActiveTab] = useState<"facilities" | "tickets">("facilities");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFacilityForStatus, setSelectedFacilityForStatus] = useState<CampusFacilityItem | null>(null);
  const [selectedTicketForResolution, setSelectedTicketForResolution] = useState<LabFaultTicket | null>(null);
  const [showFaultModal, setShowFaultModal] = useState(false);

  // Optimistic handler when updating status
  const handleStatusUpdated = (updatedFacility: CampusFacilityItem) => {
    setFacilities((prev) =>
      prev.map((f) => (f.id === updatedFacility.id ? { ...f, ...updatedFacility } : f))
    );
  };

  // Optimistic handler when logging a new fault
  const handleFaultCreated = (newTicket: LabFaultTicket) => {
    setTickets((prev) => [newTicket, ...prev]);
    setMetrics((prev) => ({
      ...prev,
      pendingTicketsCount: prev.pendingTicketsCount + 1,
    }));
  };

  // Optimistic handler when resolving ticket
  const handleTicketUpdated = (updatedTicket: LabFaultTicket) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === updatedTicket.id ? { ...t, ...updatedTicket } : t))
    );
    if (updatedTicket.status === "RESOLVED") {
      setMetrics((prev) => ({
        ...prev,
        pendingTicketsCount: Math.max(0, prev.pendingTicketsCount - 1),
        resolvedTicketsCount: prev.resolvedTicketsCount + 1,
      }));
    }
  };

  const filteredFacilities = facilities.filter((f) => {
    const q = searchQuery.toLowerCase();
    return (
      f.facilityName.toLowerCase().includes(q) ||
      f.facilityId.toLowerCase().includes(q) ||
      (f.currentDetail && f.currentDetail.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Technician Identification Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="min-w-0">
          <span className="text-[10px] font-mono tracking-widest text-indigo-400 uppercase font-bold">
            Technical Staff Desk
          </span>
          <h2 className="text-xl font-black tracking-tight break-words">{staff.fullName}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-300 font-mono">
            <span>ID: {staff.employeeId}</span>
            <span>·</span>
            <span>{staff.department}</span>
            <span>·</span>
            <span>{staff.designation}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowFaultModal(true)}
          className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
        >
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>Report Equipment Breakdown</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Assigned Lab Facilities
            </span>
            <p className="text-2xl font-black text-slate-900">{metrics.totalLabsMonitored}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Active Breakdown Tickets
            </span>
            <p className="text-2xl font-black text-amber-600">{metrics.pendingTicketsCount}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Resolved Service Tickets
            </span>
            <p className="text-2xl font-black text-emerald-600">{metrics.resolvedTicketsCount}</p>
          </div>
        </div>
      </div>

      {/* Navigation Switcher */}
      <div className="flex border-b border-slate-200 pb-3">
        <div className="flex overflow-x-auto max-w-full bg-slate-100 p-1 rounded-xl text-xs font-bold gap-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("facilities")}
            className={`min-h-10 sm:min-h-0 px-3.5 sm:px-4 py-2 rounded-lg transition cursor-pointer shrink-0 ${
              activeTab === "facilities"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Equipment & Facilities Matrix ({facilities.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("tickets")}
            className={`min-h-10 sm:min-h-0 px-3.5 sm:px-4 py-2 rounded-lg transition cursor-pointer shrink-0 ${
              activeTab === "tickets"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Fault Redressal Tickets ({tickets.length})
          </button>
        </div>
      </div>

      {/* Facilities Matrix Tab */}
      {activeTab === "facilities" && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by facility name, lab ID, or service note..."
              className="w-full h-11 sm:h-10 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFacilities.length === 0 ? (
              <div className="col-span-full py-12 text-center text-slate-400 text-xs">
                No lab facilities match the search criteria.
              </div>
            ) : (
              filteredFacilities.map((facility) => {
                const isOp = facility.status.toLowerCase().includes("operational");
                const isMaint = facility.status.toLowerCase().includes("maintenance");
                const isOff = facility.status.toLowerCase().includes("offline");

                return (
                  <div
                    key={facility.id}
                    className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-mono font-bold uppercase text-indigo-600">
                          {facility.facilityId}
                        </span>
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                            isOp
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : isMaint
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : isOff
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-blue-50 text-blue-700 border-blue-200"
                          }`}
                        >
                          {facility.status}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900">
                        {facility.facilityName}
                      </h4>

                      <p className="text-xs text-slate-500 leading-relaxed">
                        {facility.currentDetail || "Standard practical schedule running."}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-mono">
                        Updated {new Date(facility.updatedAt).toLocaleDateString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedFacilityForStatus(facility)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 text-[11px] font-bold transition cursor-pointer"
                      >
                        <Wrench className="h-3 w-3 text-indigo-600" />
                        <span>Update Status</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Fault Tickets Tab */}
      {activeTab === "tickets" && (
        <>
          {/* Mobile Fault Tickets */}
          <div className="md:hidden space-y-3">
            {tickets.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white py-12 px-4 text-center text-slate-400 text-xs shadow-xs">
                No facility breakdown tickets logged.
              </div>
            ) : (
              tickets.map((t) => (
                <div key={t.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-indigo-600">{t.ticketNumber}</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          t.urgency === "CRITICAL"
                            ? "bg-rose-100 text-rose-800"
                            : t.urgency === "HIGH"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {t.urgency}
                      </span>
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border border-slate-300 bg-slate-50 text-slate-700">
                        {t.status}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">{t.context || t.subcategory}</div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{t.description}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <span className="font-mono text-slate-500 text-[11px]">
                      {new Date(t.createdAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedTicketForResolution(t)}
                      className="min-h-10 px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition shadow-xs cursor-pointer"
                    >
                      Resolve
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Fault Tickets Table */}
          <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Ticket</th>
                  <th className="py-3.5 px-4">Equipment & Context</th>
                  <th className="py-3.5 px-4">Urgency</th>
                  <th className="py-3.5 px-4">Logged On</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No facility breakdown tickets logged.
                    </td>
                  </tr>
                ) : (
                  tickets.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-indigo-600">
                        {t.ticketNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{t.context || t.subcategory}</div>
                        <div className="text-[11px] text-slate-500 line-clamp-1">{t.description}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            t.urgency === "CRITICAL"
                              ? "bg-rose-100 text-rose-800"
                              : t.urgency === "HIGH"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {t.urgency}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">
                        {new Date(t.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border border-slate-300 bg-slate-50 text-slate-700">
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedTicketForResolution(t)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] transition shadow-xs cursor-pointer"
                        >
                          Resolve
                        </button>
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

      {/* Status Modal */}
      {selectedFacilityForStatus && (
        <FacilityStatusModal
          facility={selectedFacilityForStatus}
          onSuccess={handleStatusUpdated}
          onClose={() => setSelectedFacilityForStatus(null)}
        />
      )}

      {/* Fault Modal */}
      {showFaultModal && (
        <LabFaultReportModal
          facilities={facilities}
          onSuccess={handleFaultCreated}
          onClose={() => setShowFaultModal(false)}
        />
      )}

      {/* Ticket Directive Modal */}
      {selectedTicketForResolution && (
        <TicketResolutionModal
          ticket={selectedTicketForResolution as any}
          endpoint="/api/staff/registrar/complaints"
          onSuccess={handleTicketUpdated as any}
          onClose={() => setSelectedTicketForResolution(null)}
        />
      )}
    </div>
  );
}