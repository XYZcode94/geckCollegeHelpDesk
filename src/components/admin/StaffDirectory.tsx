"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Search,
  ShieldCheck,
  ShieldAlert,
  Trash2,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  Mail,
  Building2,
} from "lucide-react";

export interface StaffItem {
  id: string;
  fullName: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  phone?: string | null;
  status: "ACTIVE" | "SUSPENDED";
  mustChangePassword: boolean;
  createdAt: string;
}

export function StaffDirectory({ refreshKey }: { refreshKey?: number }) {
  const [staffList, setStaffList] = useState<StaffItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/staff");
      const data = await res.json();
      if (data.success && Array.isArray(data.staff)) {
        setStaffList(data.staff);
      } else {
        setStaffList([]);
      }
    } catch (err) {
      console.error(err);
      setStaffList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [refreshKey]);

  const toggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    setActionId(id);
    try {
      const res = await fetch("/api/admin/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (res.ok) {
        setStaffList((prev) =>
          prev.map((s) => (s.id === id ? { ...s, status: nextStatus as any } : s))
        );
      }
    } finally {
      setActionId(null);
    }
  };

  const deleteStaff = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove ${name}?`)) return;
    setActionId(id);
    try {
      const res = await fetch(`/api/admin/staff?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setStaffList((prev) => prev.filter((s) => s.id !== id));
      }
    } finally {
      setActionId(null);
    }
  };

  const filtered = staffList.filter((s) =>
    s.fullName.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    s.employeeId.toLowerCase().includes(search.toLowerCase()) ||
    s.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Staff Directory & Provisioning</h2>
            <p className="text-xs text-muted-foreground">Manage active accounts, credentials, and faculty access</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search faculty or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 border border-border rounded-xl bg-background text-xs outline-none focus:ring-1 focus:ring-indigo-600"
            />
          </div>
          <button
            onClick={fetchStaff}
            disabled={loading}
            className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition-colors disabled:opacity-50"
            title="Refresh Directory"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Loading staff directory...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
          No staff accounts found. Click "Add New Staff" to provision credentials.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border text-muted-foreground font-semibold">
                <th className="pb-3 px-2">Staff Member</th>
                <th className="pb-3 px-2">Employee ID</th>
                <th className="pb-3 px-2">Department</th>
                <th className="pb-3 px-2">Account Status</th>
                <th className="pb-3 px-2">Password Status</th>
                <th className="pb-3 px-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((member) => (
                <tr key={member.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-2">
                    <div className="font-semibold text-foreground">{member.fullName}</div>
                    <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {member.email}
                    </div>
                  </td>
                  <td className="py-3 px-2 font-mono font-medium text-foreground">
                    {member.employeeId}
                  </td>
                  <td className="py-3 px-2">
                    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Building2 className="h-3 w-3" />
                      {member.department}
                    </span>
                    <div className="text-[10px] text-muted-foreground">{member.designation}</div>
                  </td>
                  <td className="py-3 px-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold text-[10px] ${
                        member.status === "ACTIVE"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                          : "bg-destructive/10 text-destructive border border-destructive/20"
                      }`}
                    >
                      {member.status === "ACTIVE" ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <XCircle className="h-3 w-3" />
                      )}
                      {member.status}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    {member.mustChangePassword ? (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 text-[11px]">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Temporary (Pending Change)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-[11px]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Activated
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-2 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => toggleStatus(member.id, member.status)}
                        disabled={actionId === member.id}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          member.status === "ACTIVE"
                            ? "border-destructive/30 text-destructive hover:bg-destructive/10"
                            : "border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10"
                        }`}
                      >
                        {member.status === "ACTIVE" ? "Suspend" : "Activate"}
                      </button>
                      <button
                        onClick={() => deleteStaff(member.id, member.fullName)}
                        disabled={actionId === member.id}
                        className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        title="Delete staff record"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}