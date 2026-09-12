"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import { ShieldAlert, X, AlertCircle, CheckCircle2 } from "lucide-react";
import type { CampusFacilityItem, LabFaultTicket } from "@/types/lab-facility";

interface Props {
  facilities: CampusFacilityItem[];
  onSuccess: (newTicket: LabFaultTicket) => void;
  onClose: () => void;
}

export function LabFaultReportModal({ facilities, onSuccess, onClose }: Props) {
  const [selectedFacility, setSelectedFacility] = useState<string>(
    facilities[0]?.facilityName || "Computer Lab 1"
  );
  const [equipmentName, setEquipmentName] = useState("");
  const [urgency, setUrgency] = useState<"LOW" | "MEDIUM" | "HIGH" | "CRITICAL">("HIGH");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!equipmentName.trim() || !description.trim()) {
      setError("Please specify the faulty equipment component and detailed breakdown description.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetcher<{
        success: boolean;
        message: string;
        data: LabFaultTicket;
      }>("/api/student/grievances", {
        method: "POST",
        body: JSON.stringify({
          category: "FACILITY",
          subcategory: "Lab Equipment",
          context: `${selectedFacility}: ${equipmentName.trim()}`,
          urgency,
          description: description.trim(),
        }),
      });

      onSuccess(res.data);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to log equipment maintenance ticket.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-rose-900 text-white">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-rose-400" />
            <h3 className="text-sm font-extrabold tracking-tight">Report Equipment Breakdown</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Target Laboratory / Facility *
            </label>
            <select
              value={selectedFacility}
              onChange={(e) => setSelectedFacility(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              {facilities.map((f) => (
                <option key={f.id} value={f.facilityName}>
                  {f.facilityName} ({f.facilityId})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Equipment / Unit Tag *
              </label>
              <input
                type="text"
                required
                value={equipmentName}
                onChange={(e) => setEquipmentName(e.target.value)}
                placeholder="e.g. CRO Unit #4 or CNC Lathe #2"
                className="w-full h-10 px-3 rounded-xl border border-slate-300 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Repair Urgency
              </label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as any)}
                className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="LOW">LOW (Non-critical)</option>
                <option value="MEDIUM">MEDIUM (Impairs next week batch)</option>
                <option value="HIGH">HIGH (Scheduled practical halted)</option>
                <option value="CRITICAL">CRITICAL (Safety/Hazard risk)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Fault Symptoms & Observations *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe malfunction, error codes, burnt components, or replacement requirements..."
              className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 leading-relaxed"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                "Dispatching..."
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Dispatch Repair Ticket</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}