"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Edit,
  Filter,
  KeyRound,
  Loader2,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCog,
  X,
} from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import {
  STAFF_CATEGORY_PRESETS,
  type EmploymentTypeOption,
  type NonFacultyStaffRole,
  type StaffCategoryPreset,
  type StaffStatusOption,
} from "@/lib/directoryRoles";

interface StaffRosterItem {
  id: string;
  fullName: string;
  email: string;
  employeeId: string;
  role: NonFacultyStaffRole;
  department: string;
  designation: string;
  phone: string | null;
  hostelScope: string | null;
  clubScope: string | null;
  employmentType: EmploymentTypeOption;
  status: StaffStatusOption;
  categoryKey: string;
  categoryLabel: string;
}

const DEFAULT_PRESET = STAFF_CATEGORY_PRESETS[0];

const INITIAL_FORM = {
  id: "",
  presetKey: DEFAULT_PRESET.key,
  fullName: "",
  email: "",
  employeeId: "",
  role: DEFAULT_PRESET.role as NonFacultyStaffRole,
  department: DEFAULT_PRESET.defaultDepartment,
  designation: DEFAULT_PRESET.defaultDesignation,
  phone: "",
  hostelScope: "",
  employmentType: "PERMANENT" as EmploymentTypeOption,
  status: "ACTIVE" as StaffStatusOption,
};

export default function WebmasterStaffPage() {
  const confirm = useConfirm();
  const router = useRouter();
  const [staffList, setStaffList] = useState<StaffRosterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | StaffStatusOption>("ALL");

  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string; credentials?: { empId: string; email: string; tempPassword: string } } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const loadStaff = useCallback(async () => {
    try {
      const res = await fetch(`/api/staff/webmaster/staff?ts=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.status === 401 || res.status === 403) {
        router.replace("/staff/login?from=/staff/webmaster/staff");
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        setStaffList(Array.isArray(data.staff) ? data.staff : []);
      } else {
        setBanner({ type: "error", text: data?.message || "Failed to load staff roster." });
      }
    } catch (err) {
      console.error("Failed to load staff roster:", err);
      setBanner({ type: "error", text: "Network error while loading staff roster." });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  const fetchStaff = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      await loadStaff();
    },
    [loadStaff]
  );

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/staff/webmaster/staff?ts=${Date.now()}`, { cache: "no-store" })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) {
          router.replace("/staff/login?from=/staff/webmaster/staff");
          return;
        }
        const data = await res.json();
        if (cancelled) return;
        if (res.ok && data.success) {
          setStaffList(Array.isArray(data.staff) ? data.staff : []);
        } else {
          setBanner({ type: "error", text: data?.message || "Failed to load staff roster." });
        }
      })
      .catch((err) => {
        console.error("Failed to load staff roster:", err);
        if (!cancelled) {
          setBanner({ type: "error", text: "Network error while loading staff roster." });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const activePreset: StaffCategoryPreset = useMemo(() => {
    return (
      STAFF_CATEGORY_PRESETS.find((p) => p.key === formData.presetKey) ||
      STAFF_CATEGORY_PRESETS[0]
    );
  }, [formData.presetKey]);

  const openCreateModal = () => {
    setModalError(null);
    setFormData(INITIAL_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (member: StaffRosterItem) => {
    setModalError(null);
    setFormData({
      id: member.id,
      presetKey: member.categoryKey || "OTHER",
      fullName: member.fullName,
      email: member.email,
      employeeId: member.employeeId,
      role: member.role,
      department: member.department,
      designation: member.designation,
      phone: member.phone || "",
      hostelScope: member.hostelScope || "",
      employmentType: member.employmentType || "PERMANENT",
      status: member.status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE",
    });
    setIsModalOpen(true);
  };

  const handlePresetChange = (presetKey: string) => {
    const preset = STAFF_CATEGORY_PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;
    setFormData((prev) => ({
      ...prev,
      presetKey: preset.key,
      role: preset.role,
      department: preset.defaultDepartment,
      designation: preset.defaultDesignation,
      hostelScope: preset.supportsHostelScope ? prev.hostelScope : "",
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setBanner(null);

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.department.trim() ||
      !formData.designation.trim()
    ) {
      setModalError("Full Name, Official Email, Department/Unit, and Designation are required.");
      return;
    }

    setSaving(true);
    try {
      const isEdit = Boolean(formData.id);
      const res = await fetch("/api/staff/webmaster/staff", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          ...(isEdit ? { id: formData.id } : {}),
          fullName: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          ...(isEdit ? {} : { employeeId: formData.employeeId.trim() || undefined }),
          role: formData.role,
          department: formData.department.trim(),
          designation: formData.designation.trim(),
          phone: formData.phone.trim() || null,
          hostelScope: activePreset.supportsHostelScope ? formData.hostelScope.trim() || null : null,
          employmentType: formData.employmentType,
          ...(isEdit ? { status: formData.status } : {}),
        }),
      });
      const result = await res.json().catch(() => null);

      if (!res.ok || !result?.success) {
        setModalError(result?.message || "Failed to save staff profile.");
        return;
      }

      setBanner({
        type: "success",
        text: isEdit
          ? `Updated ${result.staff.fullName} (${result.staff.categoryLabel}) successfully.`
          : `Provisioned ${result.staff.fullName} (${result.staff.categoryLabel}) successfully.`,
        credentials: result.initialPassword
          ? {
              empId: result.staff.employeeId,
              email: result.staff.email,
              tempPassword: result.initialPassword,
            }
          : undefined,
      });

      setIsModalOpen(false);
      await fetchStaff(true);
      router.refresh();
    } catch (err) {
      console.error("Save staff failed:", err);
      setModalError("Network error while saving staff member.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (member: StaffRosterItem) => {
    if (member.email.toLowerCase() === "admin@gec.ac.in") {
      setBanner({ type: "error", text: "Root administrator cannot be suspended." });
      return;
    }
    const nextStatus: StaffStatusOption = member.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    setMutatingId(member.id);
    setBanner(null);

    try {
      const res = await fetch("/api/staff/webmaster/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ id: member.id, status: nextStatus }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || !result?.success) {
        setBanner({ type: "error", text: result?.message || "Failed to update status." });
        return;
      }
      setBanner({
        type: "success",
        text: `${member.fullName} is now ${nextStatus}.`,
      });
      await fetchStaff(true);
    } catch {
      setBanner({ type: "error", text: "Network error while updating staff status." });
    } finally {
      setMutatingId(null);
    }
  };

  const handleDelete = async (member: StaffRosterItem) => {
    if (member.email.toLowerCase() === "admin@gec.ac.in") {
      setBanner({ type: "error", text: "Root administrator cannot be deleted." });
      return;
    }
    const ok = await confirm({
      title: "Remove staff account?",
      description: `Permanently remove ${member.fullName} (${member.employeeId})?`,
      confirmLabel: "Remove Account",
      variant: "danger",
    });
    if (!ok) {
      return;
    }
    setMutatingId(member.id);
    setBanner(null);

    try {
      const res = await fetch(`/api/staff/webmaster/staff?id=${encodeURIComponent(member.id)}`, {
        method: "DELETE",
        cache: "no-store",
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || !result?.success) {
        setBanner({ type: "error", text: result?.message || "Failed to remove staff account." });
        return;
      }
      setBanner({ type: "success", text: `Removed ${member.fullName} from Staff Directory.` });
      await fetchStaff(true);
      router.refresh();
    } catch {
      setBanner({ type: "error", text: "Network error while deleting staff member." });
    } finally {
      setMutatingId(null);
    }
  };

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return staffList.filter((member) => {
      const matchesSearch =
        !q ||
        member.fullName.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        member.employeeId.toLowerCase().includes(q) ||
        member.department.toLowerCase().includes(q) ||
        member.designation.toLowerCase().includes(q) ||
        member.categoryLabel.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === "ALL" || member.categoryKey === selectedCategory;

      const matchesStatus =
        selectedStatus === "ALL" || member.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [staffList, searchQuery, selectedCategory, selectedStatus]);

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto space-y-6 sm:space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary font-mono">
            <Shield className="h-3 w-3" /> Webmaster Control Center
          </span>
          <h1 className="text-xl sm:text-3xl font-black mt-1">Staff Management &amp; Operations Roster</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage Admission Staff, Security Guards, Web &amp; App Maintainers, Lab Assistants, Hostel Wardens, Clerks, Registrar, Accounts, Library, and Operations personnel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/staff/webmaster/faculty"
            className="min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-bold text-foreground hover:bg-muted transition"
          >
            <span>Faculty Directory</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => fetchStaff(true)}
            disabled={refreshing}
            className="min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-semibold text-foreground hover:bg-muted transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-primary" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="min-h-11 sm:min-h-0 justify-center inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Member Profile</span>
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`rounded-2xl border p-4 text-xs space-y-2 ${
            banner.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {banner.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span className="font-semibold leading-relaxed">{banner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="p-1 rounded hover:bg-black/10 cursor-pointer shrink-0"
              aria-label="Dismiss alert"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {banner.credentials && (
            <div className="rounded-xl bg-background/80 border border-border p-3 text-foreground font-mono text-[11px] flex flex-wrap gap-x-5 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5 text-primary" />
                EMP ID: <strong>{banner.credentials.empId}</strong>
              </span>
              <span>
                Email: <strong>{banner.credentials.email}</strong>
              </span>
              <span>
                Temporary Password: <strong>{banner.credentials.tempPassword}</strong>
              </span>
            </div>
          )}
        </div>
      )}

      {/* ── Search & Filters ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 bg-card border border-border p-3.5 sm:p-4 rounded-2xl shadow-xs">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search name, email, EMP ID, department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-base sm:text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex items-center gap-2 w-full">
          <UserCog className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background px-3 py-2.5 text-base sm:text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            <option value="ALL">All Staff Categories ({staffList.length})</option>
            {STAFF_CATEGORY_PRESETS.map((preset) => (
              <option key={preset.key} value={preset.key}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 w-full">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as "ALL" | StaffStatusOption)}
            className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background px-3 py-2.5 text-base sm:text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer uppercase font-mono"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="SUSPENDED">SUSPENDED</option>
          </select>
        </div>
      </div>

      {/* ── Staff Grid ── */}
      {loading ? (
        <div className="text-xs text-muted-foreground py-16 text-center">Loading staff roster...</div>
      ) : filteredStaff.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredStaff.map((member) => {
            const isRoot = member.email.toLowerCase() === "admin@gec.ac.in";
            const busy = mutatingId === member.id;
            return (
              <div
                key={member.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-primary uppercase tracking-wider truncate">
                      {member.categoryLabel}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-mono bg-primary/10 text-primary px-2 py-0.5 rounded font-bold">
                        {member.role}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                          member.status === "ACTIVE"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {member.status}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-foreground">{member.fullName}</h3>
                    <p className="text-xs font-semibold text-muted-foreground mt-0.5">
                      {member.designation}
                    </p>
                    <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                      {member.employeeId} · <span className="break-all">{member.email}</span>
                    </p>
                  </div>

                  <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 pt-1">
                    <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">{member.department}</span>
                  </p>

                  {member.hostelScope && (
                    <p className="text-[11px] text-muted-foreground">
                      <strong className="text-foreground">Hostel Scope:</strong> {member.hostelScope}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted-foreground font-mono text-[11px] inline-flex items-center gap-1 truncate">
                    <Phone className="h-3 w-3 shrink-0" />
                    {member.phone || "No phone"}
                  </span>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => openEditModal(member)}
                      className="font-bold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Edit className="h-3.5 w-3.5" /> Edit
                    </button>

                    {!isRoot && (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggleStatus(member)}
                          className="font-bold text-amber-600 hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          title={member.status === "ACTIVE" ? "Suspend account" : "Reactivate account"}
                        >
                          {member.status === "ACTIVE" ? (
                            <ShieldAlert className="h-3.5 w-3.5" />
                          ) : (
                            <ShieldCheck className="h-3.5 w-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDelete(member)}
                          className="font-bold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          aria-label={`Remove ${member.fullName}`}
                        >
                          {busy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-xs text-muted-foreground space-y-2">
          <p>No staff members match your current filter criteria.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("ALL");
              setSelectedStatus("ALL");
            }}
            className="text-primary font-bold hover:underline cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* ── Add/Edit Staff Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">
          <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto overscroll-contain rounded-3xl bg-card border border-border p-5 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">
                  {formData.id ? "Edit Staff Member Profile" : "Add Staff Member Profile"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Provision Admission Staff, Security Guards, Web/App Maintainers, Clerks, Wardens, Lab Technicians, and Operations personnel.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl hover:bg-muted text-muted-foreground cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {modalError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold block mb-1">Staff Category / System Role *</label>
                <select
                  value={formData.presetKey}
                  onChange={(e) => handlePresetChange(e.target.value)}
                  className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs cursor-pointer"
                >
                  {STAFF_CATEGORY_PRESETS.map((preset) => (
                    <option key={preset.key} value={preset.key}>
                      {preset.label} ({preset.role}) — {preset.group}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                    placeholder="Ravi Shankar Kumar"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Official Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                    placeholder="staff.member@geckishanganj.ac.in"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1">Department / Unit *</label>
                  <input
                    type="text"
                    required
                    list="staff-dept-suggestions"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                    placeholder={activePreset.defaultDepartment}
                  />
                  <datalist id="staff-dept-suggestions">
                    {activePreset.suggestedDepartments.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="font-bold block mb-1">Designation / Title *</label>
                  <input
                    type="text"
                    required
                    list="staff-desig-suggestions"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                    placeholder={activePreset.defaultDesignation}
                  />
                  <datalist id="staff-desig-suggestions">
                    {activePreset.suggestedDesignations.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                    placeholder="+91 98XXXXXXXX"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Employment Type</label>
                  <select
                    value={formData.employmentType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        employmentType: e.target.value as EmploymentTypeOption,
                      })
                    }
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs font-mono cursor-pointer"
                  >
                    <option value="PERMANENT">PERMANENT</option>
                    <option value="TEMPORARY">TEMPORARY</option>
                    <option value="GUEST">GUEST</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {!formData.id && (
                  <div>
                    <label className="font-bold block mb-1">Employee ID (Optional)</label>
                    <input
                      type="text"
                      value={formData.employeeId}
                      onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                      className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs font-mono"
                      placeholder="Auto-generated (EMP2026-XXX)"
                    />
                  </div>
                )}

                {activePreset.supportsHostelScope && (
                  <div>
                    <label className="font-bold block mb-1">Assigned Hostel Scope</label>
                    <input
                      type="text"
                      value={formData.hostelScope}
                      onChange={(e) => setFormData({ ...formData, hostelScope: e.target.value })}
                      className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                      placeholder="Boys Hostel 1 / Girls Hostel"
                    />
                  </div>
                )}

                {formData.id && (
                  <div>
                    <label className="font-bold block mb-1">Account Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value as StaffStatusOption })
                      }
                      className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs font-mono cursor-pointer"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 rounded-xl px-4 py-2 bg-muted text-muted-foreground hover:text-foreground font-bold cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2 bg-primary text-primary-foreground font-bold shadow-xs hover:opacity-90 cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{saving ? "Saving..." : "Save Staff Profile"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
