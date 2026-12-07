"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  Building2,
  Plus,
  Edit2,
  Search,
  User,
  Mail,
  FlaskConical,
  Upload,
  Loader2,
  RefreshCw,
  X,
  AlertCircle,
  ExternalLink,
  CheckCircle2,
  Briefcase,
  BookOpen,
} from "lucide-react";
import { CreateDepartmentModal } from "@/components/webmaster/CreateDepartmentModal";
import { ManageCurriculumModal } from "@/components/webmaster/ManageCurriculumModal";

interface DepartmentItem {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  hod?: {
    id: string;
    fullName: string;
    email: string;
    phone?: string | null;
  } | null;
  publicProfile?: {
    id: string;
    hodName?: string | null;
    hodEmail?: string | null;
    hodPhone?: string | null;
    hodMessage?: string | null;
    labOverview?: string | null;
    facilities?: string | null;
    placementStats?: string | null;
    achievements?: string | null;
    clubActivities?: string | null;
    bannerImage?: string | null;
    updatedAt?: string;
  } | null;
}

export default function WebmasterDepartmentsPage() {
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  // Modal States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<DepartmentItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [bannerFile, setBannerFile] = useState<File | null>(null);

  // Curriculum Modal State
  const [curriculumDept, setCurriculumDept] = useState<DepartmentItem | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    hodName: "",
    hodEmail: "",
    hodPhone: "",
    hodMessage: "",
    labOverview: "",
    facilities: "",
    placementStats: "",
    achievements: "",
    clubActivities: "",
  });

  const fetchDepartments = async () => {
    setLoading(true);
    setActionError(null);
    try {
      const res = await fetch("/api/staff/webmaster/departments");
      if (res.status === 401 || res.status === 403) {
        window.location.href = "/staff/login?from=/staff/webmaster/departments";
        return;
      }
      const data = await res.json();
      if (data.success && Array.isArray(data.departments)) {
        setDepartments(data.departments);
      } else {
        setDepartments([]);
      }
    } catch {
      setActionError("Failed to fetch department records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const openEditModal = (dept: DepartmentItem) => {
    setSelectedDept(dept);
    setBannerFile(null);
    setFormData({
      hodName: dept.publicProfile?.hodName || dept.hod?.fullName || "",
      hodEmail: dept.publicProfile?.hodEmail || dept.hod?.email || "",
      hodPhone: dept.publicProfile?.hodPhone || dept.hod?.phone || "",
      hodMessage: dept.publicProfile?.hodMessage || "",
      labOverview: dept.publicProfile?.labOverview || "",
      facilities: dept.publicProfile?.facilities || "",
      placementStats: dept.publicProfile?.placementStats || "",
      achievements: dept.publicProfile?.achievements || "",
      clubActivities: dept.publicProfile?.clubActivities || "",
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDept) return;

    setSaving(true);
    setActionError(null);

    try {
      let bannerImage = selectedDept.publicProfile?.bannerImage || null;

      if (bannerFile) {
        const uploadData = new FormData();
        uploadData.append("file", bannerFile);
        uploadData.append("folder", "department-banners");

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: uploadData,
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok || !uploadJson.success) {
          throw new Error(uploadJson.message || "Banner image upload failed.");
        }
        bannerImage = uploadJson.url || uploadJson.fileUrl;
      }

      const payload = {
        departmentId: selectedDept.id,
        ...formData,
        bannerImage,
      };

      const res = await fetch("/api/staff/webmaster/departments", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();
      if (!res.ok || !resData.success) {
        throw new Error(resData.message || "Failed to update department profile.");
      }

      setIsModalOpen(false);
      fetchDepartments();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error saving profile.");
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(() => {
    return departments.filter((d) => {
      const q = search.toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        (d.hod?.fullName && d.hod.fullName.toLowerCase().includes(q))
      );
    });
  }, [departments, search]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-20 text-foreground">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-5">
        <div>
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-1">
            <Building2 className="h-4 w-4" />
            <span>Academic Branches &amp; Engineering Showcase</span>
          </div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              Department Showcases CMS
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-accent border border-primary/20 text-primary font-bold text-xs">
              {departments.length}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
            Maintain public-facing branch profiles: HOD vision, lab facilities, placements, and semester curricula.
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={fetchDepartments}
            disabled={loading}
            className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold text-muted-foreground hover:text-foreground transition cursor-pointer"
            title="Refresh Profiles"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync Profiles</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-[0.98] transition shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Department</span>
          </button>
        </div>
      </div>

      {actionError && (
        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-medium">{actionError}</span>
        </div>
      )}

      {/* Search Filter */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <input
          type="text"
          placeholder="Filter by department name or code (e.g. CSE, ECE, Mechanical)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-input bg-card text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none"
        />
      </div>

      {/* Department Cards Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-xs text-muted-foreground gap-2">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span>Loading department profiles...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-xs text-muted-foreground space-y-3">
          <p>No departments found matching your search.</p>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider hover:opacity-90 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add First Department</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((dept) => {
            const hasProfile = Boolean(dept.publicProfile);

            return (
              <div
                key={dept.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-primary/40 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-md bg-accent border border-primary/20 text-primary font-mono font-bold text-xs">
                        {dept.code}
                      </span>
                      <h3 className="text-base font-bold text-foreground mt-1.5">{dept.name}</h3>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        hasProfile
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                          : "bg-muted text-muted-foreground border-border"
                      }`}
                    >
                      {hasProfile ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Configured</span>
                        </>
                      ) : (
                        <span>Needs Setup</span>
                      )}
                    </span>
                  </div>

                  {dept.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {dept.description}
                    </p>
                  )}

                  <div className="pt-2 border-t border-border/60 space-y-1.5 text-xs">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <User className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="truncate">
                        HOD:{" "}
                        <strong className="text-foreground">
                          {dept.publicProfile?.hodName || dept.hod?.fullName || "Not Appointed"}
                        </strong>
                      </span>
                    </div>

                    {(dept.publicProfile?.hodEmail || dept.hod?.email) && (
                      <div className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
                        <Mail className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {dept.publicProfile?.hodEmail || dept.hod?.email}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                  <a
                    href={`/departments/${dept.code.toLowerCase()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
                  >
                    <span>Public Page</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>

                  <div className="flex items-center gap-1.5">
                    {/* Curriculum Manager Button */}
                    <button
                      type="button"
                      onClick={() => setCurriculumDept(dept)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-primary/20 bg-primary/10 hover:bg-primary hover:text-primary-foreground text-xs font-semibold text-primary transition cursor-pointer"
                      title="Manage Semesters & Courses"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Curriculum</span>
                    </button>

                    {/* Edit Profile Button */}
                    <button
                      type="button"
                      onClick={() => openEditModal(dept)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-muted/40 hover:bg-muted text-xs font-semibold transition cursor-pointer"
                    >
                      <Edit2 className="h-3 w-3" />
                      <span>{hasProfile ? "Profile" : "Setup"}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Department Popup */}
      <CreateDepartmentModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onDepartmentCreated={fetchDepartments}
      />

      {/* Curriculum Manager Modal */}
      {curriculumDept && (
        <ManageCurriculumModal
          isOpen={Boolean(curriculumDept)}
          onClose={() => setCurriculumDept(null)}
          departmentId={curriculumDept.id}
          departmentName={curriculumDept.name}
          departmentCode={curriculumDept.code}
        />
      )}

      {/* Edit Profile Modal */}
      {isModalOpen && selectedDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in">
          <div className="relative w-full max-w-2xl rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-2xl space-y-4 text-foreground max-h-[90dvh] flex flex-col overflow-hidden">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3 shrink-0">
              <div className="min-w-0">
                <h2 className="text-base font-bold break-words">
                  Edit Department Profile: {selectedDept.name} ({selectedDept.code})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Updates public website assets, lab descriptions, and HOD desk information.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="h-10 w-10 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs overflow-y-auto overscroll-contain pr-1 flex-1">
              <div className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-3">
                <span className="font-bold text-xs uppercase tracking-wider text-muted-foreground block">
                  1. Leadership &amp; Public Desk
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold">HOD Name</label>
                    <input
                      type="text"
                      placeholder="Dr. K. R. Sharma"
                      value={formData.hodName}
                      onChange={(e) => setFormData({ ...formData, hodName: e.target.value })}
                      className="w-full h-11 sm:h-9 px-2.5 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold">Desk Email</label>
                    <input
                      type="email"
                      placeholder="hod.cse@college.edu.in"
                      value={formData.hodEmail}
                      onChange={(e) => setFormData({ ...formData, hodEmail: e.target.value })}
                      className="w-full h-11 sm:h-9 px-2.5 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2 lg:col-span-1">
                    <label className="font-semibold">Desk Phone</label>
                    <input
                      type="tel"
                      placeholder="9876543210"
                      value={formData.hodPhone}
                      onChange={(e) => setFormData({ ...formData, hodPhone: e.target.value })}
                      className="w-full h-11 sm:h-9 px-2.5 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">HOD Message &amp; Vision</label>
                  <textarea
                    rows={3}
                    placeholder="Welcome statement from the HOD..."
                    value={formData.hodMessage}
                    onChange={(e) => setFormData({ ...formData, hodMessage: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-input bg-background outline-none focus:border-primary resize-none"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-3">
                <span className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <FlaskConical className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>2. Laboratories &amp; Infrastructure</span>
                </span>

                <div className="space-y-1">
                  <label className="font-semibold">Workstations &amp; Lab Overview</label>
                  <textarea
                    rows={3}
                    placeholder="e.g. AI/ML GPU Computing Lab, Microprocessor Lab..."
                    value={formData.labOverview}
                    onChange={(e) => setFormData({ ...formData, labOverview: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-input bg-background outline-none focus:border-primary resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">General Facilities</label>
                  <input
                    type="text"
                    placeholder="e.g. Smart Seminar Hall, Branch Library (2,000+ volumes)"
                    value={formData.facilities}
                    onChange={(e) => setFormData({ ...formData, facilities: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-3">
                <span className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  <span>3. Placements &amp; Technical Achievements</span>
                </span>

                <div className="space-y-1">
                  <label className="font-semibold">Placement Records &amp; Major Recruiters</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. 92% placement rate, Highest package 18 LPA, Major recruiters: TCS, Infosys..."
                    value={formData.placementStats}
                    onChange={(e) => setFormData({ ...formData, placementStats: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-input bg-background outline-none focus:border-primary resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">Patents, Publications &amp; Awards</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. 14 IEEE journal papers, Smart India Hackathon winners..."
                    value={formData.achievements}
                    onChange={(e) => setFormData({ ...formData, achievements: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-input bg-background outline-none focus:border-primary resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">Branch Societies &amp; Student Clubs</label>
                  <input
                    type="text"
                    placeholder="e.g. ACM Chapter, Robotics Cell"
                    value={formData.clubActivities}
                    onChange={(e) => setFormData({ ...formData, clubActivities: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Department Graphic Header</label>
                <label className="flex items-center justify-center gap-2 h-9 px-3 rounded-xl border border-dashed border-border bg-muted/20 hover:bg-muted/40 cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="text-muted-foreground truncate max-w-55">
                    {bannerFile ? bannerFile.name : "Choose graphic header"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) setBannerFile(e.target.files[0]);
                    }}
                  />
                </label>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-border shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto h-11 sm:h-9 px-4 rounded-xl border border-border text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto h-11 sm:h-9 px-5 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Profile</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}