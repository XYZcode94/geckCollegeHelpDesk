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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-md max-h-[90dvh] flex flex-col rounded-2xl shadow-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Wrench className="h-5 w-5 text-indigo-600 shrink-0" />
            <h3 className="text-sm font-extrabold text-slate-900 truncate">
              Update Facility Readiness
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="h-10 w-10 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 text-xs overflow-y-auto overscroll-contain">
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
            <p className="text-sm font-bold text-slate-900 break-words">{facility.facilityName}</p>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Operational Status *
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              className="w-full p-3 rounded-xl border border-slate-300 text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
            />
          </div>

          <div className="pt-3 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-11 sm:min-h-0 px-4 py-2 rounded-xl border border-slate-200 sm:border-transparent text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-11 sm:h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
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