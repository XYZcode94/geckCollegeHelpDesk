"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import { UserPlus, X, AlertCircle, CheckCircle2, Car, Shield } from "lucide-react";
import type { VisitorLogItem } from "@/types/security";

interface Props {
  onSuccess: (newVisitor: VisitorLogItem) => void;
  onClose: () => void;
}

const GATES = ["MAIN_GATE", "EAST_GATE", "HOSTEL_GATE", "WORKSHOP_GATE"];
const ID_TYPES = ["AADHAAR", "VOTER_ID", "DRIVING_LICENSE", "PAN_CARD", "OTHER"];

export function VisitorCheckInModal({ onSuccess, onClose }: Props) {
  const [visitorName, setVisitorName] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [whomToMeet, setWhomToMeet] = useState("");
  const [purpose, setPurpose] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [idProofType, setIdProofType] = useState("AADHAAR");
  const [idProofNumber, setIdProofNumber] = useState("");
  const [gateNumber, setGateNumber] = useState("MAIN_GATE");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!visitorName.trim() || !visitorPhone.trim() || !whomToMeet.trim() || !purpose.trim()) {
      setError("Please complete all mandatory visitor credentials.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetcher<{
        success: boolean;
        message: string;
        data: VisitorLogItem;
      }>("/api/staff/security/visitors", {
        method: "POST",
        body: JSON.stringify({
          visitorName: visitorName.trim(),
          visitorPhone: visitorPhone.trim(),
          whomToMeet: whomToMeet.trim(),
          purpose: purpose.trim(),
          vehicleNumber: vehicleNumber.trim() || undefined,
          idProofType,
          idProofNumber: idProofNumber.trim() || undefined,
          gateNumber,
        }),
      });

      onSuccess(res.data);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to log visitor entry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-lg max-h-[90dvh] flex flex-col rounded-2xl shadow-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <UserPlus className="h-5 w-5 text-indigo-600 shrink-0" />
            <h3 className="text-base font-extrabold text-slate-900 truncate">Campus Visitor Ingress</h3>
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

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Visitor Full Name *
              </label>
              <input
                type="text"
                required
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="Full legal name"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Contact Phone *
              </label>
              <input
                type="tel"
                required
                value={visitorPhone}
                onChange={(e) => setVisitorPhone(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Host Contact / Department *
              </label>
              <input
                type="text"
                required
                value={whomToMeet}
                onChange={(e) => setWhomToMeet(e.target.value)}
                placeholder="e.g. Dr. Verma (CSE) or Registrar"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Entry Gate *
              </label>
              <select
                value={gateNumber}
                onChange={(e) => setGateNumber(e.target.value)}
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {GATES.map((g) => (
                  <option key={g} value={g}>
                    {g.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Purpose of Visit *
            </label>
            <input
              type="text"
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. Official inquiry, guardian meeting, delivery"
              className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Vehicle No
              </label>
              <input
                type="text"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                placeholder="BR-11-XX-0000"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 font-mono text-base sm:text-xs uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                ID Proof Type
              </label>
              <select
                value={idProofType}
                onChange={(e) => setIdProofType(e.target.value)}
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {ID_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                ID Proof Number
              </label>
              <input
                type="text"
                value={idProofNumber}
                onChange={(e) => setIdProofNumber(e.target.value.toUpperCase())}
                placeholder="Last 4 digits or ID"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 font-mono text-base sm:text-xs uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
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
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-11 sm:h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                "Logging..."
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Issue Pass & Allow Ingress</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}