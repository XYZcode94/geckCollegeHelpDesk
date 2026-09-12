"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import { Wrench, X, AlertCircle, CheckCircle2 } from "lucide-react";
import type { CampusFacilityItem } from "@/types/lab-facility";

interface Props {
  facility: CampusFacilityItem;
  onSuccess: (updated: CampusFacilityItem) => void;
  onClose: () => void;
}

const STATUS_OPTIONS = [
  { value: "Operational", label: "Operational (Ready for Practical Sessions)" },
  { value: "Under Maintenance", label: "Under Maintenance (Scheduled Calibration/Servicing)" },
  { value: "Degraded", label: "Degraded Performance (Partial Workstations Available)" },
  { value: "Offline", label: "Offline (Critical Fault / Power Down)" },
];

export function FacilityStatusModal({ facility, onSuccess, onClose }: Props) {
  const [status, setStatus] = useState(facility.status);
  const [currentDetail, setCurrentDetail] = useState(facility.currentDetail || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetcher<{
        success: boolean;
        message: string;
        data: CampusFacilityItem;
      }>("/api/staff/lab/status", {
        method: "PUT",
        body: JSON.stringify({
          facilityId: facility.facilityId,
          status,
          currentDetail: currentDetail.trim() || undefined,
        }),
      });

      onSuccess(res.data);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to update lab equipment status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-indigo-600" />
            <h3 className="text-sm font-extrabold text-slate-900">
              Update Facility Readiness
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition cursor-pointer"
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

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-0.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-600 font-bold">
              ID: {facility.facilityId}
            </span>
            <p className="text-sm font-bold text-slate-900">{facility.facilityName}</p>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Operational Status *
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Service Notes & Maintenance Details
            </label>
            <textarea
              rows={3}
              value={currentDetail}
              onChange={(e) => setCurrentDetail(e.target.value)}
              placeholder="e.g. 12/40 Workstations undergoing GPU driver update, air compressor active..."
              className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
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
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                "Recording..."
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Update Equipment Status</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}