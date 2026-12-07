"use client";

import React, { useState } from "react";
import { Check, Copy, KeyRound, ShieldAlert, X } from "lucide-react";
import type { StaffMember } from "@/types/admin-staff";

interface Props {
  staff: StaffMember;
  rawKey: string;
  onClose: () => void;
}

export function CredentialBannerDialog({ staff, rawKey, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore in non-secure frames
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl shadow-xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm">
            <KeyRound className="h-5 w-5 shrink-0" />
            <span>Credentials Generated</span>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="h-10 w-10 sm:h-8 sm:w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
          <p className="font-bold text-slate-900 break-words">{staff.fullName}</p>
          <p className="text-slate-500 font-mono break-all">{staff.email}</p>
          <span className="inline-block font-mono text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
            {staff.employeeId} · {staff.role}
          </span>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Single-Use Temporary Password
          </label>
          <div className="flex flex-col min-[380px]:flex-row items-stretch min-[380px]:items-center gap-2">
            <code className="flex-1 p-2.5 rounded-xl bg-slate-100 border border-slate-200 font-mono font-black text-sm text-slate-900 tracking-wider break-all">
              {rawKey}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              className="h-11 sm:h-10 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-600">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-600" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-[11px] text-amber-900">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
          <span>
            This credential was dispatched via institutional SMTP. The account will
            be prompted for an immediate password update upon their initial login.
          </span>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-11 sm:min-h-9 px-5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
}