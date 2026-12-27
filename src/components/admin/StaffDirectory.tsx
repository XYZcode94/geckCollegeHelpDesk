"use client";

import React, { useEffect, useState, useMemo } from "react";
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
  AlertCircle,
  Filter,
  Shield,
  Phone,
} from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmDialog";

export interface StaffItem {
  id: string;
  fullName: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  role: string;
  phone?: string | null;
  status: "ACTIVE" | "SUSPENDED" | "INACTIVE";
  mustChangePassword?: boolean;
  createdAt?: string;
}

export function StaffDirectory({ refreshKey }: { refreshKey?: number }) {
  const confirm = useConfirm();
  const [staffList, setStaffList] = useState<StaffItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [actionId, setActionId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchStaff = async () => {
    setLoading(true);
    setActionError(null);
    try {
      const res = await fetch("/api/admin/staff");

      if (res.status === 401 || res.status === 403) {
        window.location.href = "/admin/login";
        return;
      }

      const data = await res.json();
      if (data.success && Array.isArray(data.staff)) {
        setStaffList(data.staff);
      } else {
        setStaffList([]);
      }
    } catch {
      setActionError("Failed to synchronize staff directory from the server.");
      setStaffList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [refreshKey]);

  const toggleStatus = async (id: string, currentStatus: string, email: string) => {
    if (email.toLowerCase() === "admin@gec.ac.in") {
      setActionError("Master root administrator cannot be suspended.");
      return;
    }

    const nextStatus = currentStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    setActionId(id);
    setActionError(null);

    try {
      const res = await fetch("/api/admin/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update account status.");
      }

      setStaffList((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s))
      );
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error updating account status.");
    } finally {
      setActionId(null);
    }
  };

  const deleteStaff = async (id: string, name: string, email: string) => {
    if (email.toLowerCase() === "admin@gec.ac.in") {
      setActionError("Master root administrator account cannot be deleted.");
      return;
    }

    const ok = await confirm({
      title: "Permanently delete staff record?",
      description: `Are you sure you want to permanently delete ${name} (${email})?`,
      confirmLabel: "Delete Permanently",
      variant: "danger",
    });
    if (!ok) return;

    setActionId(id);
    setActionError(null);

    try {
      const res = await fetch(`/api/admin/staff?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete staff record.");
      }

      setStaffList((prev) => prev.filter((s) => s.id !== id));
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error deleting staff record.");
    } finally {
      setActionId(null);
    }
  };

  const filtered = useMemo(() => {
    return staffList.filter((s) => {
      const query = search.toLowerCase();
      const matchesSearch =
        s.fullName.toLowerCase().includes(query) ||
        s.email.toLowerCase().includes(query) ||
        s.employeeId.toLowerCase().includes(query) ||
        s.department.toLowerCase().includes(query) ||
        s.designation.toLowerCase().includes(query);

      const matchesRole = roleFilter === "ALL" || s.role === roleFilter;
      const matchesStatus = statusFilter === "ALL" || s.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [staffList, search, roleFilter, statusFilter]);

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-5">
      {/* Top Controls Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-border/60">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-foreground">Personnel Directory</h2>
            <p className="text-xs text-muted-foreground">Manage active accounts, role delegation, and access status</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Search personnel, ID, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 sm:h-9 pl-9 pr-3 py-1.5 border border-input rounded-xl bg-background text-base sm:text-xs text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-xs transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <Filter className="h-3.5 w-3.5 text-muted-foreground shrink-0 hidden sm:block" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="flex-1 sm:flex-initial h-11 sm:h-9 py-1.5 px-2.5 text-base sm:text-xs rounded-xl border border-input bg-background text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none cursor-pointer shadow-xs"
            >
              <option value="ALL">All Roles</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              <option value="ADMIN">ADMIN</option>
              <option value="DEAN">DEAN</option>
              <option value="HOD">HOD</option>
              <option value="FACULTY">FACULTY</option>
              <option value="REGISTRAR">REGISTRAR</option>
              <option value="CLERK">CLERK</option>
              <option value="ACCOUNTANT">ACCOUNTANT</option>
              <option value="WARDEN">WARDEN</option>
              <option value="LIBRARIAN">LIBRARIAN</option>
              <option value="LAB_ASSISTANT">LAB ASSISTANT</option>
              <option value="GUARD">GUARD</option>
              <option value="WEBMASTER">WEBMASTER</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex-1 sm:flex-initial h-11 sm:h-9 py-1.5 px-2.5 text-base sm:text-xs rounded-xl border border-input bg-background text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none cursor-pointer shadow-xs"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
            </select>

            <button
              onClick={fetchStaff}
              disabled={loading}
              aria-label="Refresh Directory"
              className="h-11 w-11 sm:h-9 sm:w-9 flex items-center justify-center rounded-xl border border-border bg-background hover:bg-muted text-muted-foreground transition-colors disabled:opacity-50 cursor-pointer shadow-xs shrink-0"
              title="Refresh Directory"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Action Error Banner */}
      {actionError && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-medium">{actionError}</span>
        </div>
      )}

      {/* Directory Listing */}
      {loading ? (
        <div className="py-16 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span>Synchronizing personnel roster...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-xs text-muted-foreground">
          No personnel match your search criteria.
        </div>
      ) : (
        <>
          {/* Mobile Personnel Cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((member) => {
              const isRootAdmin = member.email.toLowerCase() === "admin@gec.ac.in";

              return (
                <div
                  key={member.id}
                  className="rounded-2xl border border-border bg-background/60 p-4 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground break-words">{member.fullName}</div>
                      <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        <Mail className="h-3 w-3 shrink-0" />
                        <span className="break-all">{member.email}</span>
                      </div>
                      {member.phone && (
                        <div className="text-[10px] text-muted-foreground/80 flex items-center gap-1 mt-0.5 font-mono">
                          <Phone className="h-2.5 w-2.5 shrink-0" />
                          <span>{member.phone}</span>
                        </div>
                      )}
                    </div>

                    <span
                      className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold text-[10px] ${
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
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60">
                    <span className="font-mono font-bold text-foreground px-2 py-0.5 rounded-md bg-muted/60 border border-border/60">
                      {member.employeeId}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold text-[10px] bg-primary/10 border border-primary/20 text-primary">
                      <Shield className="h-2.5 w-2.5" />
                      {member.role}
                    </span>
                    {member.mustChangePassword ? (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 text-[11px] font-medium">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                        <span>Temporary Key</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                        <span>Initialized</span>
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground">
                      <Building2 className="h-3 w-3 text-muted-foreground shrink-0" />
                      <span>{member.department}</span>
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">{member.designation}</div>
                  </div>

                  <div className="pt-2 border-t border-border/60">
                    {isRootAdmin ? (
                      <span className="inline-block text-[10px] font-mono text-muted-foreground font-semibold px-2.5 py-1 rounded bg-muted/40 border border-border/40">
                        ROOT PROTECTED
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleStatus(member.id, member.status, member.email)}
                          disabled={actionId === member.id}
                          className={`flex-1 min-h-10 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                            member.status === "ACTIVE"
                              ? "border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                              : "border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
                          }`}
                        >
                          {actionId === member.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin mx-auto" />
                          ) : member.status === "ACTIVE" ? (
                            "Suspend"
                          ) : (
                            "Activate"
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteStaff(member.id, member.fullName, member.email)}
                          disabled={actionId === member.id}
                          aria-label="Delete staff record"
                          className="h-10 w-10 flex items-center justify-center rounded-xl border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                          title="Delete staff record"
                        >
                          {actionId === member.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-destructive" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Directory Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/80 text-muted-foreground font-semibold">
                <th className="pb-3 px-3">Personnel</th>
                <th className="pb-3 px-3">Employee ID</th>
                <th className="pb-3 px-3">Role & Function</th>
                <th className="pb-3 px-3">Department & Designation</th>
                <th className="pb-3 px-3">Account Status</th>
                <th className="pb-3 px-3">Password Lifecycle</th>
                <th className="pb-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.map((member) => {
                const isRootAdmin = member.email.toLowerCase() === "admin@gec.ac.in";

                return (
                  <tr key={member.id} className="hover:bg-muted/30 transition-colors">
                    {/* Personnel Info */}
                    <td className="py-3 px-3">
                      <div className="font-semibold text-foreground">{member.fullName}</div>
                      <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        <Mail className="h-3 w-3 shrink-0" />
                        <span className="truncate">{member.email}</span>
                      </div>
                      {member.phone && (
                        <div className="text-[10px] text-muted-foreground/80 flex items-center gap-1 mt-0.5 font-mono">
                          <Phone className="h-2.5 w-2.5 shrink-0" />
                          <span>{member.phone}</span>
                        </div>
                      )}
                    </td>

                    {/* Employee ID */}
                    <td className="py-3 px-3 font-mono font-bold text-foreground">
                      <span className="px-2 py-0.5 rounded-md bg-muted/60 border border-border/60">
                        {member.employeeId}
                      </span>
                    </td>

                    {/* Role */}
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold text-[10px] bg-primary/10 border border-primary/20 text-primary">
                        <Shield className="h-2.5 w-2.5" />
                        {member.role}
                      </span>
                    </td>

                    {/* Department & Designation */}
                    <td className="py-3 px-3">
                      <div className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground">
                        <Building2 className="h-3 w-3 text-muted-foreground shrink-0" />
                        <span>{member.department}</span>
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">{member.designation}</div>
                    </td>

                    {/* Account Status Badge */}
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold text-[10px] ${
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

                    {/* Password State */}
                    <td className="py-3 px-3">
                      {member.mustChangePassword ? (
                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 text-[11px] font-medium">
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                          <span>Temporary Key</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                          <span>Initialized</span>
                        </span>
                      )}
                    </td>

                    {/* Action Buttons */}
                    <td className="py-3 px-3 text-right">
                      {isRootAdmin ? (
                        <span className="text-[10px] font-mono text-muted-foreground font-semibold px-2 py-1 rounded bg-muted/40 border border-border/40">
                          ROOT PROTECTED
                        </span>
                      ) : (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleStatus(member.id, member.status, member.email)}
                            disabled={actionId === member.id}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                              member.status === "ACTIVE"
                                ? "border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                                : "border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
                            }`}
                          >
                            {actionId === member.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : member.status === "ACTIVE" ? (
                              "Suspend"
                            ) : (
                              "Activate"
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteStaff(member.id, member.fullName, member.email)}
                            disabled={actionId === member.id}
                            className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer disabled:opacity-50"
                            title="Delete staff record"
                          >
                            {actionId === member.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-destructive" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </>
      )}
    </div>
  );
}