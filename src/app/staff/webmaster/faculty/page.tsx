"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Building,
  CheckCircle2,
  Edit,
  Filter,
  Loader2,
  MapPin,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { FacultyGridAvatar } from "@/components/faculty/FacultyGridAvatar";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import {
  FACULTY_DESIGNATION_SUGGESTIONS,
  FACULTY_ROLE_OPTIONS,
  type AcademicFacultyRole,
  type StaffStatusOption,
} from "@/lib/directoryRoles";

interface DepartmentOption {
  id: string;
  name: string;
  code: string;
  slug?: string | null;
}

interface FacultyRosterItem {
  id: string;
  fullName: string;
  email: string;
  employeeId: string;
  designation: string;
  department: string;
  role: AcademicFacultyRole;
  status: StaffStatusOption;
  employmentType?: string;
  phone: string | null;
  avatarUrl?: string | null;
  effectivePhotoUrl?: string | null;
  photoSource?: "PERSONAL" | "INSTITUTIONAL" | "LEGACY" | "INITIAL";
  primaryDepartmentId: string | null;
  primaryDepartment: DepartmentOption | null;
  facultyCode?: string;
  qualification?: string;
  specialization?: string;
  office?: string;
  bio?: string;
}

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];

const INITIAL_FORM = {
  id: "",
  fullName: "",
  email: "",
  designation: "Assistant Professor",
  departmentId: "",
  phone: "",
  office: "",
  qualification: "",
  specialization: "",
  bio: "",
  role: "FACULTY" as AcademicFacultyRole,
  status: "ACTIVE" as StaffStatusOption,
  avatarUrl: null as string | null,
};

export default function WebmasterFacultyPage() {
  const router = useRouter();
  const confirm = useConfirm();
  const [facultyList, setFacultyList] = useState<FacultyRosterItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("ALL");
  const [selectedRole, setSelectedRole] = useState<"ALL" | AcademicFacultyRole>("ALL");

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoMessage, setPhotoMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoSourceLabel, setPhotoSourceLabel] = useState<"PERSONAL" | "INSTITUTIONAL" | "LEGACY" | "INITIAL">("INITIAL");
  const [avatarTouched, setAvatarTouched] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const loadFaculty = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/faculty-list?ts=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.status === 401 || res.status === 403) {
        router.replace("/staff/login?from=/staff/webmaster/faculty");
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        setFacultyList(Array.isArray(data.faculty) ? data.faculty : []);
        setDepartments(Array.isArray(data.departments) ? data.departments : []);
      } else {
        setBanner({
          type: "error",
          text: data?.message || "Failed to load faculty directory records.",
        });
      }
    } catch (err) {
      console.error("Failed to load faculty records:", err);
      setBanner({ type: "error", text: "Network error while fetching faculty records." });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  const fetchData = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      await loadFaculty();
    },
    [loadFaculty]
  );

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/admin/faculty-list?ts=${Date.now()}`, { cache: "no-store" })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) {
          router.replace("/staff/login?from=/staff/webmaster/faculty");
          return;
        }
        const data = await res.json();
        if (cancelled) return;
        if (res.ok && data.success) {
          setFacultyList(Array.isArray(data.faculty) ? data.faculty : []);
          setDepartments(Array.isArray(data.departments) ? data.departments : []);
        } else {
          setBanner({
            type: "error",
            text: data?.message || "Failed to load faculty directory records.",
          });
        }
      })
      .catch((err) => {
        console.error("Failed to load faculty records:", err);
        if (!cancelled) {
          setBanner({ type: "error", text: "Network error while fetching faculty records." });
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

  const openCreateModal = () => {
    setModalError(null);
    setPhotoMessage(null);
    setAvatarTouched(false);
    setPhotoPreviewUrl(null);
    setPhotoSourceLabel("INITIAL");
    setFormData({
      ...INITIAL_FORM,
      departmentId: departments[0]?.id || "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (member: FacultyRosterItem) => {
    setModalError(null);
    setPhotoMessage(null);
    setAvatarTouched(false);
    setPhotoPreviewUrl(member.avatarUrl || member.effectivePhotoUrl || null);
    setPhotoSourceLabel(member.photoSource || (member.avatarUrl ? "PERSONAL" : "INITIAL"));
    setFormData({
      id: member.id,
      fullName: member.fullName || "",
      email: member.email || "",
      designation: member.designation || "Assistant Professor",
      departmentId: member.primaryDepartmentId || departments[0]?.id || "",
      phone: member.phone || "",
      office: member.office || "",
      qualification: member.qualification || "M.Tech / Ph.D.",
      specialization: member.specialization || "",
      bio: member.bio || "",
      role: member.role === "HOD" ? "HOD" : "FACULTY",
      status: member.status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE",
      avatarUrl: member.avatarUrl || null,
    });
    setIsModalOpen(true);
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setPhotoMessage(null);
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setPhotoMessage({
        type: "error",
        text: "Please select a JPEG, PNG, or WebP image file.",
      });
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoMessage({
        type: "error",
        text: "Photo exceeds the 5MB limit. Please choose a smaller image.",
      });
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPhotoPreviewUrl(localPreview);
    setPhotoUploading(true);

    try {
      const uploadForm = new FormData();
      uploadForm.append("file", file);
      uploadForm.append("folder", "faculty-avatars");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: uploadForm,
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || !result?.success || !result?.url) {
        setPhotoMessage({
          type: "error",
          text: result?.message || "Photo upload failed. Please try again.",
        });
        setPhotoPreviewUrl(formData.avatarUrl || null);
        return;
      }

      setFormData((prev) => ({ ...prev, avatarUrl: String(result.url) }));
      setPhotoPreviewUrl(String(result.url));
      setPhotoSourceLabel("PERSONAL");
      setAvatarTouched(true);
      setPhotoMessage({
        type: "success",
        text: `Uploaded (${result.sizeKB} KB). Click "Save Faculty Profile" to apply.`,
      });
    } catch {
      setPhotoMessage({
        type: "error",
        text: "Network error while uploading photo.",
      });
      setPhotoPreviewUrl(formData.avatarUrl || null);
    } finally {
      setPhotoUploading(false);
      URL.revokeObjectURL(localPreview);
    }
  };

  const handleRemovePhoto = () => {
    setFormData((prev) => ({ ...prev, avatarUrl: null }));
    setPhotoPreviewUrl(null);
    setPhotoSourceLabel("INITIAL");
    setAvatarTouched(true);
    setPhotoMessage({
      type: "success",
      text: "Photo marked for removal. Click \"Save Faculty Profile\" to confirm.",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setBanner(null);

    if (photoUploading) {
      setModalError("Please wait for the photo upload to finish before saving.");
      return;
    }

    if (!formData.fullName.trim() || !formData.email.trim() || !formData.departmentId) {
      setModalError("Full Name, Official Email, and Assigned Department are required.");
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        id: formData.id,
        fullName: formData.fullName,
        email: formData.email,
        designation: formData.designation,
        departmentId: formData.departmentId,
        phone: formData.phone,
        office: formData.office,
        qualification: formData.qualification,
        specialization: formData.specialization,
        bio: formData.bio,
        role: formData.role,
        status: formData.status,
      };
      if (avatarTouched) {
        payload.avatarUrl = formData.avatarUrl;
      }

      const res = await fetch("/api/admin/faculty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify(payload),
      });
      const result = await res.json().catch(() => null);

      if (!res.ok || !result?.success) {
        setModalError(result?.error || result?.message || "Failed to save faculty profile.");
        return;
      }

      const initialCredentials = result?.initialPassword
        ? ` Employee ID: ${result.faculty.employeeId} · Temporary password: ${result.initialPassword}`
        : "";
      setBanner({
        type: "success",
        text: `${formData.id ? "Updated" : "Created"} ${result.faculty?.fullName || formData.fullName} successfully.${initialCredentials}`,
      });
      setIsModalOpen(false);
      await fetchData(true);
      router.refresh();
    } catch (err) {
      console.error("Save faculty failed:", err);
      setModalError("Network error while saving faculty profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (member: FacultyRosterItem) => {
    const ok = await confirm({
      title: "Remove faculty profile?",
      description: `Remove faculty profile for ${member.fullName} (${member.employeeId})? If they have active tickets, suspend the profile instead.`,
      confirmLabel: "Remove Profile",
      variant: "danger",
    });
    if (!ok) {
      return;
    }

    setDeletingId(member.id);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin/faculty?id=${encodeURIComponent(member.id)}`, {
        method: "DELETE",
        cache: "no-store",
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || !result?.success) {
        setBanner({ type: "error", text: result?.error || "Failed to delete faculty profile." });
        return;
      }
      setBanner({ type: "success", text: `Removed ${member.fullName} from Faculty Directory.` });
      await fetchData(true);
      router.refresh();
    } catch {
      setBanner({ type: "error", text: "Network error while removing faculty profile." });
    } finally {
      setDeletingId(null);
    }
  };

  const filteredFaculty = facultyList.filter((member) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      member.fullName?.toLowerCase().includes(q) ||
      member.email?.toLowerCase().includes(q) ||
      member.employeeId?.toLowerCase().includes(q) ||
      member.designation?.toLowerCase().includes(q) ||
      (member.specialization || "").toLowerCase().includes(q);

    const matchesDept = selectedDept === "ALL" || member.primaryDepartmentId === selectedDept;
    const matchesRole = selectedRole === "ALL" || member.role === selectedRole;

    return matchesSearch && matchesDept && matchesRole;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto space-y-6 sm:space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary font-mono">
            <Shield className="h-3 w-3" /> Webmaster Control Center
          </span>
          <h1 className="text-xl sm:text-3xl font-black mt-1">Academic Faculty Directory</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage teaching faculty and HOD profiles across academic departments. Changes sync directly to the website, Android app, and department rosters.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/staff/webmaster/staff"
            className="min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-bold text-foreground hover:bg-muted transition"
          >
            <span>Non-Faculty Staff</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => fetchData(true)}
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
            <span>Add Faculty Profile</span>
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`rounded-2xl border p-4 text-xs flex items-start justify-between gap-3 ${
            banner.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {banner.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <span className="font-medium leading-relaxed break-words">{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="p-1 rounded hover:bg-black/10 cursor-pointer shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ── Dynamic Search & Multi-Filter Bar ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 bg-card border border-border p-3.5 sm:p-4 rounded-2xl shadow-xs">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search name, email, EMP ID, specialization..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-base sm:text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Complete Database Departments Dropdown */}
        <div className="flex items-center gap-2 w-full">
          <Building className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background px-3 py-2.5 text-base sm:text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            <option value="ALL">All Departments ({departments.length})</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name} ({dept.code})
              </option>
            ))}
          </select>
        </div>

        {/* Academic Role Filter Dropdown */}
        <div className="flex items-center gap-2 w-full">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as "ALL" | AcademicFacultyRole)}
            className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background px-3 py-2.5 text-base sm:text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer uppercase font-mono"
          >
            <option value="ALL">All Academic Roles ({facultyList.length})</option>
            {FACULTY_ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Roster Grid View ── */}
      {loading ? (
        <div className="text-xs text-muted-foreground py-16 text-center">Loading academic faculty records...</div>
      ) : filteredFaculty.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFaculty.map((member) => (
            <div
              key={member.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider truncate">
                    {member.designation}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-mono bg-primary/10 text-primary px-2 py-0.5 rounded font-bold">
                      {member.role}
                    </span>
                    {member.status !== "ACTIVE" && (
                      <span className="text-[10px] font-mono bg-rose-500/10 text-rose-600 px-2 py-0.5 rounded font-bold">
                        {member.status}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FacultyGridAvatar
                    avatarUrl={member.effectivePhotoUrl || member.avatarUrl || null}
                    name={member.fullName}
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-foreground truncate">{member.fullName}</h3>
                    <p className="text-[11px] font-mono text-muted-foreground mt-0.5 break-all">
                      {member.employeeId} · {member.email}
                    </p>
                    <span className="inline-block mt-1 text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      {member.photoSource === "PERSONAL"
                        ? "Photo: Uploaded"
                        : member.photoSource === "LEGACY" || member.photoSource === "INSTITUTIONAL"
                          ? "Photo: Legacy"
                          : "Photo: None"}
                    </span>
                  </div>
                </div>

                {member.primaryDepartment && (
                  <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                    <Building className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">
                      {member.primaryDepartment.name} ({member.primaryDepartment.code})
                    </span>
                  </p>
                )}

                {member.qualification && (
                  <p className="text-[11px] text-muted-foreground line-clamp-1">
                    <strong className="text-foreground">Qualification:</strong> {member.qualification}
                  </p>
                )}

                {member.specialization && (
                  <p className="text-[11px] text-muted-foreground line-clamp-2">
                    <strong className="text-foreground">Specialization:</strong> {member.specialization}
                  </p>
                )}

                {member.office && (
                  <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate">{member.office}</span>
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground font-mono text-[11px] inline-flex items-center gap-1 truncate">
                  <Phone className="h-3 w-3 shrink-0" />
                  {member.phone || "No phone"}
                </span>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(member)}
                    className="font-bold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === member.id}
                    onClick={() => handleDelete(member)}
                    className="font-bold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    aria-label={`Remove ${member.fullName}`}
                  >
                    {deletingId === member.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-xs text-muted-foreground space-y-2">
          <p>No academic faculty members match your current filter criteria.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedDept("ALL");
              setSelectedRole("ALL");
            }}
            className="text-primary font-bold hover:underline cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* ── Edit/Create Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">
          <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto overscroll-contain rounded-3xl bg-card border border-border p-5 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">
                  {formData.id ? "Edit Faculty Profile" : "Add Academic Faculty Member"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Only teaching Faculty and HOD accounts are managed here. Updates sync automatically with Website and Android App.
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
              {/* Authoritative Faculty Photo Upload (Staff.avatarUrl) */}
              <div className="rounded-2xl border border-border bg-muted/30 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <FacultyGridAvatar
                  avatarUrl={photoPreviewUrl}
                  name={formData.fullName || "Faculty"}
                />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-foreground">Official Faculty Photo</span>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-background border border-border text-muted-foreground">
                      {photoUploading
                        ? "Uploading..."
                        : photoSourceLabel === "PERSONAL"
                          ? "Staff.avatarUrl"
                          : photoSourceLabel === "LEGACY" || photoSourceLabel === "INSTITUTIONAL"
                            ? "Legacy Photo"
                            : "No Photo"}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    JPEG, PNG, or WebP · Max 5 MB. Stored strictly against this Staff account ID.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={photoUploading || saving}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 border border-primary/25 px-3 py-1.5 text-[11px] font-bold text-primary hover:bg-primary/15 cursor-pointer disabled:opacity-50"
                    >
                      {photoUploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {photoUploading
                          ? "Uploading..."
                          : photoPreviewUrl
                            ? "Replace Photo"
                            : "Upload Photo"}
                      </span>
                    </button>
                    {(photoPreviewUrl || formData.avatarUrl) && (
                      <button
                        type="button"
                        disabled={photoUploading || saving}
                        onClick={handleRemovePhoto}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/10 border border-rose-500/25 px-3 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-500/15 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove Photo</span>
                      </button>
                    )}
                  </div>
                  {photoMessage && (
                    <p
                      className={`text-[11px] font-medium pt-0.5 ${
                        photoMessage.type === "success"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {photoMessage.text}
                    </p>
                  )}
                </div>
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
                    placeholder="Dr. Rajesh Kumar"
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
                    placeholder="faculty@geckishanganj.ac.in"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1">Assigned Department *</label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs cursor-pointer"
                    required
                  >
                    <option value="">Select Department...</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-1">Academic Role *</label>
                  <select
                    value={formData.role}
                    onChange={(e) => {
                      const nextRole = e.target.value as AcademicFacultyRole;
                      const opt = FACULTY_ROLE_OPTIONS.find((o) => o.value === nextRole);
                      setFormData((prev) => ({
                        ...prev,
                        role: nextRole,
                        designation:
                          !prev.id && opt ? opt.defaultDesignation : prev.designation,
                      }));
                    }}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs uppercase font-mono cursor-pointer"
                  >
                    {FACULTY_ROLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1">Designation / Title *</label>
                  <input
                    type="text"
                    required
                    list="faculty-designation-list"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                    placeholder="Assistant Professor"
                  />
                  <datalist id="faculty-designation-list">
                    {FACULTY_DESIGNATION_SUGGESTIONS.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                </div>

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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1">Qualification</label>
                  <input
                    type="text"
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                    placeholder="Ph.D. (IIT Patna), M.Tech"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">Office / Cabin</label>
                  <input
                    type="text"
                    value={formData.office}
                    onChange={(e) => setFormData({ ...formData, office: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                    placeholder="CSE Block · Room 204"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Specialization / Research Interests</label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                  placeholder="Artificial Intelligence, Power Systems, Structural Analysis"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Academic Bio</label>
                <textarea
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background p-3 text-base sm:text-xs resize-y"
                  placeholder="Brief teaching experience, research publications, and lab coordination notes..."
                />
              </div>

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

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  disabled={saving || photoUploading}
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 rounded-xl px-4 py-2 bg-muted text-muted-foreground hover:text-foreground font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || photoUploading}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2 bg-primary text-primary-foreground font-bold shadow-xs hover:opacity-90 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {(saving || photoUploading) && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>
                    {photoUploading
                      ? "Uploading Photo..."
                      : saving
                        ? "Saving to Database..."
                        : "Save Faculty Profile"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
