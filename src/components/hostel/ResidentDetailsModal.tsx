"use client";

import React from "react";
import { User, Phone, ShieldAlert, X, Home, Building } from "lucide-react";
import type { ResidentStudent } from "@/types/hostel";

interface Props {
  resident: ResidentStudent;
  onClose: () => void;
}

export function ResidentDetailsModal({ resident, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-md max-h-[90dvh] flex flex-col rounded-2xl shadow-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <User className="h-5 w-5 text-indigo-600 shrink-0" />
            <h3 className="text-sm font-extrabold text-slate-900 truncate">Resident Dossier</h3>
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

        <div className="p-4 sm:p-6 space-y-4 text-xs overflow-y-auto overscroll-contain">
          {/* Student Header */}
          <div className="p-4 bg-indigo-50/60 border border-indigo-100 rounded-xl">
            <h4 className="text-base font-bold text-indigo-950 break-words">{resident.fullName}</h4>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-indigo-700 font-mono mt-0.5">
              <span>{resident.rollNo}</span>
              <span>·</span>
              <span>{resident.department} (Sem {resident.currentSemester})</span>
            </div>
          </div>

          {/* Allocation Details */}
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
            <div className="p-3 border border-slate-200 rounded-xl bg-slate-50">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                <Building className="h-3 w-3" /> Hostel Block
              </span>
              <p className="font-bold text-slate-900 mt-1">{resident.hostelName}</p>
            </div>
            <div className="p-3 border border-slate-200 rounded-xl bg-slate-50">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                <Home className="h-3 w-3" /> Room Allotment
              </span>
              <p className="font-mono font-bold text-slate-900 mt-1">
                {resident.roomNumber ? `Room ${resident.roomNumber}` : "Unassigned"}
              </p>
            </div>
          </div>

          {/* Direct & Guardian Contacts */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
              <span className="text-slate-500">Student Phone</span>
              <span className="font-mono font-semibold text-slate-800">
                {resident.phone || "Not recorded"}
              </span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
              <span className="text-slate-500">Guardian Name</span>
              <span className="font-semibold text-slate-800">
                {resident.guardianName || "Not recorded"}
              </span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
              <span className="text-slate-500">Guardian Contact</span>
              <span className="font-mono font-semibold text-slate-800">
                {resident.guardianPhone || "Not recorded"}
              </span>
            </div>
          </div>

          {/* Emergency SOS Badge */}
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-600" />
              <span className="font-bold text-rose-900">Priority SOS Contact</span>
            </div>
            <span className="font-mono font-extrabold text-rose-700">
              {resident.emergencyContact || "None listed"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}