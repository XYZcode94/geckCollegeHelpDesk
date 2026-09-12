"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import {
  UserPlus,
  X,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Copy,
  Check,
  Building,
} from "lucide-react";
import {
  STAFF_HIERARCHY_MAP,
  type InstitutionalRole,
  type StaffMember,
} from "@/types/admin-staff";

interface Props {
  onSuccess: (newStaff: StaffMember, rawKey: string | null) => void;
  onClose: () => void;
}

const ROLES: InstitutionalRole[] = Object.keys(
  STAFF_HIERARCHY_MAP
) as InstitutionalRole[];

export function StaffOnboardingModal({ onSuccess, onClose }: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<InstitutionalRole>("FACULTY");

  const [department, setDepartment] = useState<string>(
    STAFF_HIERARCHY_MAP.FACULTY.allowedDepartments[0]
  );
  const [designation, setDesignation] = useState<string>(
    STAFF_HIERARCHY_MAP.FACULTY.allowedDesignations[0]
  );
  const [hostelScope, setHostelScope] = useState("");
  const [customPassword, setCustomPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRoleChange = (newRole: InstitutionalRole) => {
    setRole(newRole);
    setDepartment(STAFF_HIERARCHY_MAP[newRole].allowedDepartments[0]);
    setDesignation(STAFF_HIERARCHY_MAP[newRole].allowedDesignations[0]);
    if (newRole !== "WARDEN") {
      setHostelScope("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim()) {
      setError("Legal name and email address are mandatory.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetcher<{
        success: boolean;
        message: string;
        staff: StaffMember;
        generatedPassword: string | null;
      }>("/api/admin/staff/create", {
        method: "POST",
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          employeeId: employeeId.trim() || undefined,
          phone: phone.trim() || null,
          role,
          department,
          designation,
          hostelScope: role === "WARDEN" ? hostelScope.trim() || null : null,
          password: customPassword.trim() || undefined,
        }),
      });

      onSuccess(res.staff, res.generatedPassword);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to provision institutional staff account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-xl rounded-2xl shadow-xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold tracking-tight">
                Provision Staff Member
              </h3>
              <p className="text-xs text-slate-400">
                Institutional IAM onboarding & access allocation
              </p>
            </div>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. S. K. Roy"
                className="w-full h-10 px-3 rounded-xl border border-slate-300 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Official Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="s.roy@gec.ac.in"
                className="w-full h-10 px-3 rounded-xl border border-slate-300 text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Employee Code (Optional)
              </label>
              <input
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value.toUpperCase())}
                placeholder="Auto-generated if blank (EMP2026-XXX)"
                className="w-full h-10 px-3 rounded-xl border border-slate-300 text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full h-10 px-3 rounded-xl border border-slate-300 text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Role Picker */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Institutional Hierarchy Role *
            </label>
            <select
              value={role}
              onChange={(e) => handleRoleChange(e.target.value as InstitutionalRole)}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Cascading Department & Designation Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Authorized Department *
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {STAFF_HIERARCHY_MAP[role].allowedDepartments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Designation *
              </label>
              <select
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {STAFF_HIERARCHY_MAP[role].allowedDesignations.map((des) => (
                  <option key={des} value={des}>
                    {des}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Conditional Warden Jurisdiction */}
          {role === "WARDEN" && (
            <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-amber-800">
                Residential Block Scope
              </label>
              <input
                type="text"
                value={hostelScope}
                onChange={(e) => setHostelScope(e.target.value.toUpperCase())}
                placeholder="e.g. BH-1 or GH-1 (Optional filter boundary)"
                className="w-full h-9 px-3 rounded-lg border border-amber-300 bg-white font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          )}

          {/* Optional Password Overwrite */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Initial Password (Leave blank to generate temporary key)
            </label>
            <input
              type="password"
              value={customPassword}
              onChange={(e) => setCustomPassword(e.target.value)}
              placeholder="Minimum 8 characters (or autogenerated)"
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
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
                "Provisioning Account..."
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Create Staff Account</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}