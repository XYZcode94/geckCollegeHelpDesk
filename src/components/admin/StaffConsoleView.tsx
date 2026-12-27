"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/ToastProvider";
import { StaffOnboardingModal } from "@/components/admin/StaffOnboardingModal";
import { CredentialBannerDialog } from "@/components/admin/CredentialBannerDialog";
import {
  Users,
  Search,
  Plus,
  ShieldCheck,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import type {
  StaffMember,
  StaffAccountStatus,
} from "@/types/admin-staff";

interface Props {
  initialStaff: StaffMember[];
}

export const STAFF_HIERARCHY_MAP: Record<string, number> = {
  ADMIN: 100,
  DEAN: 90,
  REGISTRAR: 80,
  HOD: 70,
  FACULTY: 60,
  LIBRARIAN: 50,
  WARDEN: 40,
  HOSTEL_INCHARGE: 35,
  MESS_INCHARGE: 35,
  LAB_ASSISTANT: 30,
  CLERK: 20,
  ACCOUNTANT: 20,
  GUARD: 10,
  STAFF: 10,
  OTHER: 5,
};

export function StaffConsoleView({ initialStaff }: Props) {
  const confirm = useConfirm();
  const toast = useToast();
  const [staffList, setStaffList] = useState<StaffMember[]>(initialStaff);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [createdCredential, setCreatedCredential] = useState<{
    staff: StaffMember;
    rawKey: string;
  } | null>(null);

  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const handleToggleStatus = async (
    staffId: string,
    currentStatus: StaffAccountStatus
  ) => {
    const nextStatus: StaffAccountStatus =
      currentStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";

    setMutatingId(staffId);
    setErrorBanner(null);

    try {
      const res = await fetcher<{
        success: boolean;
        message: string;
        staff: StaffMember;
      }>("/api/admin/staff", {
        method: "PATCH",
        body: JSON.stringify({ id: staffId, status: nextStatus }),
      });

      setStaffList((prev) =>
        prev.map((s) => (s.id === staffId ? { ...s, status: res.staff.status } : s))
      );
    } catch (err: any) {
      setErrorBanner(err.message || "Failed to mutate account status.");
    } finally {
      setMutatingId(null);
    }
  };

  const handleDeleteStaff = async (staffId: string, email: string) => {
    if (email === "admin@gec.ac.in") {
      toast.error("Action Denied: The master institutional root account cannot be removed.");
      return;
    }

    const ok = await confirm({
      title: "Delete staff account?",
      description: `Are you sure you want to delete account ${email}? If this staff has existing records, consider setting them to SUSPENDED instead.`,
      confirmLabel: "Delete Account",
      variant: "danger",
    });
    if (!ok) {
      return;
    }

    setMutatingId(staffId);
    setErrorBanner(null);

    try {
      await fetcher<{ success: boolean; message: string }>(
        `/api/admin/staff?id=${encodeURIComponent(staffId)}`,
        { method: "DELETE" }
      );

      setStaffList((prev) => prev.filter((s) => s.id !== staffId));
    } catch (err: any) {
      setErrorBanner(err.message || "Failed to remove staff member.");
    } finally {
      setMutatingId(null);
    }
  };

  const handleOnboardingSuccess = (newStaff: StaffMember, rawKey: string | null) => {
    setStaffList((prev) => [newStaff, ...prev]);
    if (rawKey) {
      setCreatedCredential({ staff: newStaff, rawKey });
    }
  };

  const filteredStaff = staffList.filter((s) => {
    const matchesRole = roleFilter === "ALL" ? true : s.role === roleFilter;
    const matchesStatus = statusFilter === "ALL" ? true : s.status === statusFilter;

    const q = searchQuery.toLowerCase();
    const matchesSearch =
      s.fullName.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.employeeId.toLowerCase().includes(q) ||
      s.department.toLowerCase().includes(q);

    return matchesRole && matchesStatus && matchesSearch;
  });

  const activeCount = staffList.filter((s) => s.status === "ACTIVE").length;
  const suspendedCount = staffList.filter((s) => s.status === "SUSPENDED").length;

  return (
    <div className="space-y-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Total Provisioned Staff
            </span>
            <p className="text-2xl font-black text-slate-900">{staffList.length}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Active Access Keys
            </span>
            <p className="text-2xl font-black text-emerald-600">{activeCount}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Suspended Accounts
            </span>
            <p className="text-2xl font-black text-rose-600">{suspendedCount}</p>
          </div>
        </div>
      </div>

      {errorBanner && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center justify-between">
          <span>{errorBanner}</span>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="text-rose-500 hover:text-rose-800"
          >
            ✕
          </button>
        </div>
      )}

      {/* Action Header & Search Matrix */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:flex-1 sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, employee ID..."
              className="w-full h-11 sm:h-10 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="flex-1 sm:flex-initial h-11 sm:h-10 px-3 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Roles</option>
            {Object.keys(STAFF_HIERARCHY_MAP).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-initial h-11 sm:h-10 px-3 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="SUSPENDED">SUSPENDED</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setOnboardingOpen(true)}
          className="w-full sm:w-auto h-11 sm:h-10 px-4 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Onboard New Staff</span>
        </button>
      </div>

      {/* Mobile Staff Cards */}
      <div className="md:hidden space-y-3">
        {filteredStaff.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-400 shadow-xs">
            No staff members match the selected criteria.
          </div>
        ) : (
          filteredStaff.map((member) => (
            <div
              key={member.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 break-words">{member.fullName}</div>
                  <div className="font-mono text-slate-500 text-[11px] break-all mt-0.5">
                    {member.email}
                  </div>
                </div>
                <span
                  className={`shrink-0 inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                    member.status === "ACTIVE"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : member.status === "SUSPENDED"
                      ? "bg-rose-50 text-rose-700 border-rose-200"
                      : "bg-slate-100 text-slate-600 border-slate-300"
                  }`}
                >
                  {member.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">ID & Role</span>
                  <span className="font-mono font-bold text-indigo-600">{member.employeeId}</span>{" "}
                  <span className="text-[10px] uppercase font-bold text-slate-500">({member.role})</span>
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Phone</span>
                  <span className="font-mono text-slate-700">{member.phone || "—"}</span>
                </div>
                <div className="col-span-2 min-w-0">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Department</span>
                  <span className="font-semibold text-slate-800">{member.department}</span>{" "}
                  <span className="text-[11px] text-slate-500">
                    · {member.designation}
                    {member.hostelScope && ` · [${member.hostelScope}]`}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                <button
                  type="button"
                  disabled={mutatingId === member.id}
                  onClick={() => handleToggleStatus(member.id, member.status)}
                  className={`flex-1 min-h-10 px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                    member.status === "ACTIVE"
                      ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                      : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                  }`}
                >
                  {member.status === "ACTIVE" ? "Suspend" : "Activate"}
                </button>

                {member.email !== "admin@gec.ac.in" && (
                  <button
                    type="button"
                    disabled={mutatingId === member.id}
                    onClick={() => handleDeleteStaff(member.id, member.email)}
                    className="h-10 w-10 flex items-center justify-center rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition cursor-pointer disabled:opacity-50 shrink-0"
                    title="Delete staff record"
                    aria-label="Delete staff record"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Directory Table */}
      <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left border-collapse text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3.5 px-4">Staff Member</th>
                <th className="py-3.5 px-4">Employee ID / Role</th>
                <th className="py-3.5 px-4">Department & Designation</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Administrative Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No staff members match the selected criteria.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{member.fullName}</div>
                      <div className="font-mono text-slate-500 text-[11px]">
                        {member.email}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-indigo-600 block">
                        {member.employeeId}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-slate-400">
                        {member.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">
                        {member.department}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {member.designation}
                        {member.hostelScope && ` · [${member.hostelScope}]`}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {member.phone || "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                          member.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : member.status === "SUSPENDED"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-slate-100 text-slate-600 border-slate-300"
                        }`}
                      >
                        {member.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        type="button"
                        disabled={mutatingId === member.id}
                        onClick={() => handleToggleStatus(member.id, member.status)}
                        className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold transition cursor-pointer disabled:opacity-50 ${
                          member.status === "ACTIVE"
                            ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        }`}
                      >
                        {member.status === "ACTIVE" ? "Suspend" : "Activate"}
                      </button>

                      {member.email !== "admin@gec.ac.in" && (
                        <button
                          type="button"
                          disabled={mutatingId === member.id}
                          onClick={() => handleDeleteStaff(member.id, member.email)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition cursor-pointer disabled:opacity-50"
                          title="Delete staff record"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Onboarding Wizard Portal */}
      {onboardingOpen && (
        <StaffOnboardingModal
          onSuccess={handleOnboardingSuccess}
          onClose={() => setOnboardingOpen(false)}
        />
      )}

      {/* Credential Disclosure Dialog */}
      {createdCredential && (
        <CredentialBannerDialog
          staff={createdCredential.staff}
          rawKey={createdCredential.rawKey}
          onClose={() => setCreatedCredential(null)}
        />
      )}
    </div>
  );
}