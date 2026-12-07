"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import { AlertTriangle, X, ShieldAlert, CheckCircle2 } from "lucide-react";
import type { SecurityIncidentItem, IncidentSeverity } from "@/types/security";

interface Props {
  onSuccess: (newIncident: SecurityIncidentItem) => void;
  onClose: () => void;
}

const SEVERITY_LEVELS: IncidentSeverity[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export function IncidentReportModal({ onSuccess, onClose }: Props) {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [severity, setSeverity] = useState<IncidentSeverity>("MEDIUM");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !location.trim() || !description.trim()) {
      setError("Please provide a title, location, and situational description.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetcher<{
        success: boolean;
        message: string;
        data: SecurityIncidentItem;
      }>("/api/staff/security/incidents", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          location: location.trim(),
          severity,
          description: description.trim(),
        }),
      });

      onSuccess(res.data);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to log security incident.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-lg max-h-[90dvh] flex flex-col rounded-2xl shadow-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-rose-900 text-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldAlert className="h-5 w-5 text-rose-400 shrink-0" />
            <h3 className="text-base font-extrabold tracking-tight truncate">Report Security Incident</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="h-10 w-10 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Incident Summary / Brief *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Unauthorized vehicle breach, trespass alert, perimeter fault"
              className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Campus Location *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Academic Block 2 Gate / East Boundary"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Threat / Severity Level
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as IncidentSeverity)}
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                {SEVERITY_LEVELS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Incident Report & Action Taken *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Record immediate observations, individuals involved, or police/ambulance escalation..."
              className="w-full p-3 rounded-xl border border-slate-300 text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 leading-relaxed"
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
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-11 sm:h-10 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                "Logging Incident..."
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Log Security Incident</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}