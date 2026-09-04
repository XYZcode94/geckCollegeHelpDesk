"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  Sparkles,
  Building,
  Utensils,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Loader2,
  RefreshCw,
  Upload,
  ExternalLink,
  Users,
  FileText,
  Mail,
  User,
  X,
  AlertCircle,
} from "lucide-react";

interface CampusClubItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  bannerImage?: string | null;
  logoUrl?: string | null;
  facultyLead?: string | null;
  studentLead?: string | null;
  contactMail?: string | null;
  joinUrl?: string | null;
  achievements?: string | null;
  isActive: boolean;
  updatedAt: string;
}

interface HostelDetailItem {
  id: string;
  hostelCode: string;
  overview: string;
  amenities: string;
  roomTypes?: string | null;
  feeStructure?: string | null;
  ruleBookUrl?: string | null;
  images: string[];
  updatedAt: string;
}

interface MessMenuItem {
  id: string;
  hostelCode: string;
  dayOfWeek: string;
  breakfast: string;
  lunch: string;
  snacks?: string | null;
  dinner: string;
  specialNote?: string | null;
  updatedAt: string;
}

const CLUB_CATEGORIES = ["Technical", "Cultural", "Sports", "Robotics", "Literary"];
const DAYS_OF_WEEK = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

export default function CampusFacilitiesManager() {
  const [activeTab, setActiveTab] = useState<"CLUBS" | "HOSTELS" | "MESS">("CLUBS");
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  // Data State
  const [clubs, setClubs] = useState<CampusClubItem[]>([]);
  const [hostels, setHostels] = useState<HostelDetailItem[]>([]);
  const [availableHostelCodes, setAvailableHostelCodes] = useState<string[]>([]);
  const [messMenus, setMessMenus] = useState<MessMenuItem[]>([]);

  // Search & Filters
  const [search, setSearch] = useState("");
  const [selectedClubCategory, setSelectedClubCategory] = useState("ALL");
  const [selectedMessDay, setSelectedMessDay] = useState("ALL");
  const [selectedHostelFilter, setSelectedHostelFilter] = useState("ALL");

  // Modal State
  const [isClubModalOpen, setIsClubModalOpen] = useState(false);
  const [editingClub, setEditingClub] = useState<CampusClubItem | null>(null);
  const [isHostelModalOpen, setIsHostelModalOpen] = useState(false);
  const [editingHostel, setEditingHostel] = useState<HostelDetailItem | null>(null);
  const [isMessModalOpen, setIsMessModalOpen] = useState(false);
  const [editingMess, setEditingMess] = useState<MessMenuItem | null>(null);
  const [saving, setSaving] = useState(false);

  // File Upload State
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [ruleBookFile, setRuleBookFile] = useState<File | null>(null);

  // Club Form
  const [clubForm, setClubForm] = useState({
    name: "",
    slug: "",
    category: CLUB_CATEGORIES[0],
    description: "",
    facultyLead: "",
    studentLead: "",
    contactMail: "",
    joinUrl: "",
    achievements: "",
    isActive: true,
  });

  // Hostel Detail Form
  const [hostelForm, setHostelForm] = useState({
    hostelCode: "",
    overview: "",
    amenities: "",
    roomTypes: "Single, Double, Triple Occupancy",
    feeStructure: "",
  });

  // Mess Menu Form
  const [messForm, setMessForm] = useState({
    hostelCode: "ALL",
    dayOfWeek: DAYS_OF_WEEK[0],
    breakfast: "",
    lunch: "",
    snacks: "",
    dinner: "",
    specialNote: "",
  });

  const fetchData = async () => {
    setLoading(true);
    setActionError(null);
    try {
      const res = await fetch("/api/staff/webmaster/campus");
      if (res.status === 401 || res.status === 403) {
        window.location.href = "/staff/login?from=/staff/webmaster/campus";
        return;
      }
      const data = await res.json();
      if (data.success) {
        setClubs(data.clubs || []);
        setHostels(data.hostels || []);
        setMessMenus(data.messMenus || []);
        setAvailableHostelCodes(data.hostelCodes || ["BH-1", "GH-1"]);
        if (!hostelForm.hostelCode && data.hostelCodes?.length > 0) {
          setHostelForm((prev) => ({ ...prev, hostelCode: data.hostelCodes[0] }));
        }
      }
    } catch {
      setActionError("Failed to synchronize campus data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Club Handlers
  const openCreateClub = () => {
    setEditingClub(null);
    setBannerFile(null);
    setClubForm({
      name: "",
      slug: "",
      category: CLUB_CATEGORIES[0],
      description: "",
      facultyLead: "",
      studentLead: "",
      contactMail: "",
      joinUrl: "",
      achievements: "",
      isActive: true,
    });
    setIsClubModalOpen(true);
  };

  const openEditClub = (club: CampusClubItem) => {
    setEditingClub(club);
    setBannerFile(null);
    setClubForm({
      name: club.name,
      slug: club.slug,
      category: club.category,
      description: club.description,
      facultyLead: club.facultyLead || "",
      studentLead: club.studentLead || "",
      contactMail: club.contactMail || "",
      joinUrl: club.joinUrl || "",
      achievements: club.achievements || "",
      isActive: club.isActive,
    });
    setIsClubModalOpen(true);
  };

  const handleSaveClub = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setActionError(null);

    try {
      let bannerImage = editingClub?.bannerImage || null;

      if (bannerFile) {
        const uploadData = new FormData();
        uploadData.append("file", bannerFile);
        uploadData.append("folder", "campus-clubs");

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: uploadData,
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok || !uploadJson.success) {
          throw new Error(uploadJson.message || "Failed to upload club banner.");
        }
        bannerImage = uploadJson.url || uploadJson.fileUrl;
      }

      const payload = {
        ...clubForm,
        bannerImage,
        facultyLead: clubForm.facultyLead.trim() || null,
        studentLead: clubForm.studentLead.trim() || null,
        contactMail: clubForm.contactMail.trim().toLowerCase() || null,
        joinUrl: clubForm.joinUrl.trim() || null,
        achievements: clubForm.achievements.trim() || null,
      };

      const url = editingClub
        ? `/api/staff/webmaster/campus?type=club&id=${editingClub.id}`
        : "/api/staff/webmaster/campus?type=club";

      const method = editingClub ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save club record.");
      }

      setIsClubModalOpen(false);
      fetchData();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error saving club.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClub = async (id: string, name: string) => {
    if (!confirm(`Delete club profile for "${name}"?`)) return;

    try {
      const res = await fetch(`/api/staff/webmaster/campus?type=club&id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setClubs((prev) => prev.filter((c) => c.id !== id));
      }
    } catch {
      setActionError("Failed to delete club.");
    }
  };

  // Hostel Handlers
  const openEditHostel = (hostel: HostelDetailItem) => {
    setEditingHostel(hostel);
    setRuleBookFile(null);
    setHostelForm({
      hostelCode: hostel.hostelCode,
      overview: hostel.overview,
      amenities: hostel.amenities,
      roomTypes: hostel.roomTypes || "Single, Double, Triple Occupancy",
      feeStructure: hostel.feeStructure || "",
    });
    setIsHostelModalOpen(true);
  };

  const openCreateHostel = () => {
    setEditingHostel(null);
    setRuleBookFile(null);
    setHostelForm({
      hostelCode: availableHostelCodes[0] || "BH-1",
      overview: "",
      amenities: "Wi-Fi, 24/7 Security, RO Drinking Water, Power Backup, Gym",
      roomTypes: "Double Occupancy, Triple Occupancy",
      feeStructure: "",
    });
    setIsHostelModalOpen(true);
  };

  const handleSaveHostel = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setActionError(null);

    try {
      let ruleBookUrl = editingHostel?.ruleBookUrl || null;

      if (ruleBookFile) {
        const uploadData = new FormData();
        uploadData.append("file", ruleBookFile);
        uploadData.append("folder", "hostel-rulebooks");

        const uploadRes = await fetch("/api/upload", { method: "POST", body: uploadData });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok || !uploadJson.success) {
          throw new Error(uploadJson.message || "Failed to upload rulebook PDF.");
        }
        ruleBookUrl = uploadJson.url || uploadJson.fileUrl;
      }

      const payload = {
        ...hostelForm,
        ruleBookUrl,
        roomTypes: hostelForm.roomTypes.trim() || null,
        feeStructure: hostelForm.feeStructure.trim() || null,
      };

      const res = await fetch("/api/staff/webmaster/campus?type=hostel", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save hostel profile.");
      }

      setIsHostelModalOpen(false);
      fetchData();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error saving hostel profile.");
    } finally {
      setSaving(false);
    }
  };

  // Mess Menu Handlers
  const openEditMess = (menu: MessMenuItem) => {
    setEditingMess(menu);
    setMessForm({
      hostelCode: menu.hostelCode,
      dayOfWeek: menu.dayOfWeek,
      breakfast: menu.breakfast,
      lunch: menu.lunch,
      snacks: menu.snacks || "",
      dinner: menu.dinner,
      specialNote: menu.specialNote || "",
    });
    setIsMessModalOpen(true);
  };

  const openCreateMess = () => {
    setEditingMess(null);
    setMessForm({
      hostelCode: availableHostelCodes[0] || "ALL",
      dayOfWeek: DAYS_OF_WEEK[0],
      breakfast: "",
      lunch: "",
      snacks: "",
      dinner: "",
      specialNote: "",
    });
    setIsMessModalOpen(true);
  };

  const handleSaveMess = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setActionError(null);

    try {
      const payload = {
        ...messForm,
        snacks: messForm.snacks.trim() || null,
        specialNote: messForm.specialNote.trim() || null,
      };

      const res = await fetch("/api/staff/webmaster/campus?type=mess", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save mess menu.");
      }

      setIsMessModalOpen(false);
      fetchData();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error saving mess menu.");
    } finally {
      setSaving(false);
    }
  };

  // Filtering
  const filteredClubs = useMemo(() => {
    return clubs.filter((c) => {
      const q = search.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        (c.facultyLead && c.facultyLead.toLowerCase().includes(q)) ||
        (c.studentLead && c.studentLead.toLowerCase().includes(q));

      const matchesCat = selectedClubCategory === "ALL" || c.category === selectedClubCategory;
      return matchesSearch && matchesCat;
    });
  }, [clubs, search, selectedClubCategory]);

  const filteredMessMenus = useMemo(() => {
    return messMenus.filter((m) => {
      const matchesHostel =
        selectedHostelFilter === "ALL" || m.hostelCode === selectedHostelFilter;
      const matchesDay = selectedMessDay === "ALL" || m.dayOfWeek === selectedMessDay;
      return matchesHostel && matchesDay;
    });
  }, [messMenus, selectedHostelFilter, selectedMessDay]);

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs mb-1">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span className="truncate">Campus Features, Living & Student Life</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground truncate">
            Clubs & Facilities CMS
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5 max-w-2xl">
            Manage public club profiles, hostel infrastructure details, and daily dining hall schedules.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activeTab === "CLUBS" && (
            <button
              onClick={openCreateClub}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 shadow-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Register Club</span>
            </button>
          )}

          {activeTab === "HOSTELS" && (
            <button
              onClick={openCreateHostel}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 shadow-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Configure Hostel</span>
            </button>
          )}

          {activeTab === "MESS" && (
            <button
              onClick={openCreateMess}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 shadow-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Update Menu</span>
            </button>
          )}
        </div>
      </div>

      {/* Error Alert */}
      {actionError && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-medium break-words">{actionError}</span>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-border overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab("CLUBS")}
          className={`pb-3 px-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition cursor-pointer shrink-0 ${
            activeTab === "CLUBS"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Student Clubs ({clubs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("HOSTELS")}
          className={`pb-3 px-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition cursor-pointer shrink-0 ${
            activeTab === "HOSTELS"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Building className="h-4 w-4" />
          <span>Hostel Living ({hostels.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("MESS")}
          className={`pb-3 px-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition cursor-pointer shrink-0 ${
            activeTab === "MESS"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Utensils className="h-4 w-4" />
          <span>Dining Schedules ({messMenus.length})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: CLUBS MANAGEMENT                                                   */}
      {/* ========================================================================= */}
      {activeTab === "CLUBS" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card border border-border p-3 rounded-2xl shadow-xs">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search club name, advisor, lead..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 border border-input rounded-xl bg-background text-xs outline-none focus:border-primary"
              />
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <Filter className="h-3.5 w-3.5 text-muted-foreground hidden sm:block" />
              <select
                value={selectedClubCategory}
                onChange={(e) => setSelectedClubCategory(e.target.value)}
                className="py-1.5 px-2.5 text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer"
              >
                <option value="ALL">All Categories</option>
                {CLUB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                onClick={fetchData}
                disabled={loading}
                className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition cursor-pointer"
                title="Refresh"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span>Loading clubs directory...</span>
            </div>
          ) : filteredClubs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-xs text-muted-foreground">
              No campus clubs match your criteria. Click &quot;Register Club&quot; to begin.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {filteredClubs.map((club) => (
                <div
                  key={club.id}
                  className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-primary/40 transition min-w-0"
                >
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-bold">
                          {club.category}
                        </span>
                        <h3 className="text-base font-bold text-foreground mt-1 truncate">{club.name}</h3>
                        <code className="text-[10px] text-muted-foreground font-mono block truncate">
                          /clubs/{club.slug}
                        </code>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                          club.isActive
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            : "bg-muted text-muted-foreground border-border"
                        }`}
                      >
                        {club.isActive ? "Active" : "Archived"}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed break-words">
                      {club.description}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-border/60 text-xs">
                      {club.facultyLead && (
                        <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
                          <User className="h-3 w-3 text-primary shrink-0" />
                          <span className="truncate">Advisor: <strong className="text-foreground">{club.facultyLead}</strong></span>
                        </div>
                      )}
                      {club.studentLead && (
                        <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
                          <Users className="h-3 w-3 text-emerald-500 shrink-0" />
                          <span className="truncate">Lead: <strong className="text-foreground">{club.studentLead}</strong></span>
                        </div>
                      )}
                      {club.contactMail && (
                        <div className="flex items-center gap-1.5 text-muted-foreground text-[11px] min-w-0">
                          <Mail className="h-3 w-3 shrink-0" />
                          <span className="truncate">{club.contactMail}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border/60 gap-2">
                    {club.joinUrl ? (
                      <a
                        href={club.joinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline truncate"
                      >
                        <span className="truncate">Join Portal</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">No link</span>
                    )}

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => openEditClub(club)}
                        className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                        title="Edit Club"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteClub(club.id, club.name)}
                        className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                        title="Delete Club"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: HOSTEL LIVING PROFILE MANAGEMENT                                   */}
      {/* ========================================================================= */}
      {activeTab === "HOSTELS" && (
        <div className="space-y-4">
          {loading ? (
            <div className="py-16 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span>Loading hostel profiles...</span>
            </div>
          ) : hostels.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-xs text-muted-foreground">
              No hostel profiles configured yet. Click &quot;Configure Hostel&quot; to begin.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {hostels.map((hostel) => (
                <div
                  key={hostel.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between space-y-4 min-w-0"
                >
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 font-mono font-bold text-primary text-xs shrink-0">
                          {hostel.hostelCode}
                        </span>
                        <h3 className="text-base font-bold text-foreground truncate">Living Facilities</h3>
                      </div>
                      <button
                        onClick={() => openEditHostel(hostel)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border border-border hover:bg-muted text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                      >
                        <Edit2 className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        Overview
                      </h4>
                      <p className="text-xs text-foreground leading-relaxed break-words line-clamp-4">
                        {hostel.overview}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        Amenities
                      </h4>
                      <p className="text-xs text-muted-foreground break-words">{hostel.amenities}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                      {hostel.roomTypes && (
                        <div className="text-muted-foreground truncate">
                          <strong className="text-foreground">Rooms:</strong> {hostel.roomTypes}
                        </div>
                      )}
                      {hostel.feeStructure && (
                        <div className="text-muted-foreground truncate">
                          <strong className="text-foreground">Fee:</strong> {hostel.feeStructure}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border flex items-center justify-between text-xs gap-2">
                    {hostel.ruleBookUrl ? (
                      <a
                        href={hostel.ruleBookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-primary hover:underline font-semibold text-[11px] truncate"
                      >
                        <FileText className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                        <span className="truncate">Rulebook (PDF)</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">No rulebook PDF</span>
                    )}

                    <span className="text-[10px] text-muted-foreground shrink-0">
                      Updated: {new Date(hostel.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MESS MENU ROTATING SCHEDULE                                        */}
      {/* ========================================================================= */}
      {activeTab === "MESS" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card border border-border p-3 rounded-2xl shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground">Hall:</span>
              <select
                value={selectedHostelFilter}
                onChange={(e) => setSelectedHostelFilter(e.target.value)}
                className="py-1.5 px-2.5 text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer"
              >
                <option value="ALL">All Hostels</option>
                {availableHostelCodes.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>

              <span className="text-xs font-semibold text-muted-foreground ml-2">Day:</span>
              <select
                value={selectedMessDay}
                onChange={(e) => setSelectedMessDay(e.target.value)}
                className="py-1.5 px-2.5 text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer"
              >
                <option value="ALL">All Days</option>
                {DAYS_OF_WEEK.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={fetchData}
              disabled={loading}
              className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition self-end sm:self-auto cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          {loading ? (
            <div className="py-16 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span>Loading dining schedules...</span>
            </div>
          ) : filteredMessMenus.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-xs text-muted-foreground">
              No menus configured for this view. Click &quot;Update Menu&quot; to seed daily entries.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMessMenus.map((menu) => (
                <div
                  key={menu.id}
                  className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex flex-col justify-between space-y-4 min-w-0"
                >
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2 py-0.5 rounded-md bg-muted font-mono font-bold text-[10px] shrink-0">
                          {menu.hostelCode}
                        </span>
                        <span className="font-extrabold text-sm text-foreground truncate">{menu.dayOfWeek}</span>
                      </div>
                      <button
                        onClick={() => openEditMess(menu)}
                        className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer shrink-0"
                        title="Edit Menu"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div>
                        <span className="font-bold text-primary block text-[11px] mb-0.5">Breakfast</span>
                        <span className="text-muted-foreground break-words leading-relaxed">{menu.breakfast}</span>
                      </div>
                      <div>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 block text-[11px] mb-0.5">Lunch</span>
                        <span className="text-muted-foreground break-words leading-relaxed">{menu.lunch}</span>
                      </div>
                      {menu.snacks && (
                        <div>
                          <span className="font-bold text-amber-600 dark:text-amber-400 block text-[11px] mb-0.5">Snacks & Tea</span>
                          <span className="text-muted-foreground break-words leading-relaxed">{menu.snacks}</span>
                        </div>
                      )}
                      <div>
                        <span className="font-bold text-foreground block text-[11px] mb-0.5">Dinner</span>
                        <span className="text-muted-foreground break-words leading-relaxed">{menu.dinner}</span>
                      </div>
                    </div>
                  </div>

                  {menu.specialNote && (
                    <div className="text-[11px] p-2.5 rounded-xl bg-muted/40 border border-border/60 text-muted-foreground break-words">
                      <strong>Note:</strong> {menu.specialNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: CLUB EDITOR                                                      */}
      {/* ========================================================================= */}
      {isClubModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-2xl space-y-4 text-foreground max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-border/80 pb-3 shrink-0">
              <h2 className="text-base font-bold truncate pr-2">
                {editingClub ? "Edit Club Profile" : "Register Campus Club"}
              </h2>
              <button
                onClick={() => setIsClubModalOpen(false)}
                className="p-1 rounded-lg text-muted-foreground hover:bg-muted shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveClub} className="space-y-4 text-xs overflow-y-auto pr-1 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold">Club Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. codex Club"
                    value={clubForm.name}
                    onChange={(e) =>
                      setClubForm({
                        ...clubForm,
                        name: e.target.value,
                        slug: !editingClub
                          ? e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
                          : clubForm.slug,
                      })
                    }
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">URL Slug *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. codex-club"
                    value={clubForm.slug}
                    onChange={(e) => setClubForm({ ...clubForm, slug: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background font-mono outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold">Category *</label>
                  <select
                    value={clubForm.category}
                    onChange={(e) => setClubForm({ ...clubForm, category: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none cursor-pointer"
                  >
                    {CLUB_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">Banner Image</label>
                  <label className="flex items-center justify-center gap-2 h-9 px-3 rounded-xl border border-dashed border-border bg-muted/20 hover:bg-muted/40 cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground truncate max-w-[140px]">
                      {bannerFile ? bannerFile.name : "Choose Banner"}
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
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Charter & Objectives *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Overview of workshops, annual hackathons, and membership criteria..."
                  value={clubForm.description}
                  onChange={(e) => setClubForm({ ...clubForm, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-input bg-background outline-none focus:border-primary resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold">Advisor</label>
                  <input
                    type="text"
                    placeholder="Prof. A. N. Singh"
                    value={clubForm.facultyLead}
                    onChange={(e) => setClubForm({ ...clubForm, facultyLead: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-xl border border-input bg-background outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">Student Lead</label>
                  <input
                    type="text"
                    placeholder="Ananya Verma"
                    value={clubForm.studentLead}
                    onChange={(e) => setClubForm({ ...clubForm, studentLead: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-xl border border-input bg-background outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">Contact Email</label>
                  <input
                    type="email"
                    placeholder="codex@gec.ac.in"
                    value={clubForm.contactMail}
                    onChange={(e) => setClubForm({ ...clubForm, contactMail: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-xl border border-input bg-background outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Registration URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={clubForm.joinUrl}
                  onChange={(e) => setClubForm({ ...clubForm, joinUrl: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none"
                />
              </div>

              <label className="flex items-center gap-2 p-2 rounded-xl border border-border bg-muted/20 cursor-pointer">
                <input
                  type="checkbox"
                  checked={clubForm.isActive}
                  onChange={(e) => setClubForm({ ...clubForm, isActive: e.target.checked })}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <span className="font-medium text-foreground">Publish publicly on the portal</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border shrink-0">
                <button
                  type="button"
                  onClick={() => setIsClubModalOpen(false)}
                  className="h-8 px-3.5 rounded-xl border border-border text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-8 px-4 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{editingClub ? "Save Changes" : "Register"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: HOSTEL PROFILE EDITOR                                            */}
      {/* ========================================================================= */}
      {isHostelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-2xl space-y-4 text-foreground max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-border/80 pb-3 shrink-0">
              <h2 className="text-base font-bold truncate pr-2">
                {editingHostel ? `Edit ${editingHostel.hostelCode} Profile` : "Configure Hostel Profile"}
              </h2>
              <button
                onClick={() => setIsHostelModalOpen(false)}
                className="p-1 rounded-lg text-muted-foreground hover:bg-muted shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveHostel} className="space-y-4 text-xs overflow-y-auto pr-1 flex-1">
              <div className="space-y-1">
                <label className="font-semibold">Hostel Block Identifier *</label>
                <select
                  disabled={!!editingHostel}
                  value={hostelForm.hostelCode}
                  onChange={(e) => setHostelForm({ ...hostelForm, hostelCode: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-input bg-background font-mono outline-none cursor-pointer disabled:opacity-60"
                >
                  {availableHostelCodes.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Hostel Living Overview *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe residence capacity, security checkpoints, common rooms, and gym facilities..."
                  value={hostelForm.overview}
                  onChange={(e) => setHostelForm({ ...hostelForm, overview: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-input bg-background outline-none resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Amenities (Comma Separated) *</label>
                <input
                  type="text"
                  required
                  placeholder="Wi-Fi, 24/7 Security, RO Purifier, Gym, Power Backup"
                  value={hostelForm.amenities}
                  onChange={(e) => setHostelForm({ ...hostelForm, amenities: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold">Room Types</label>
                  <input
                    type="text"
                    placeholder="Single, Double & Triple Occupancy"
                    value={hostelForm.roomTypes}
                    onChange={(e) => setHostelForm({ ...hostelForm, roomTypes: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">Annual Fee Schedule</label>
                  <input
                    type="text"
                    placeholder="e.g. Rs. 24,000 / sem"
                    value={hostelForm.feeStructure}
                    onChange={(e) => setHostelForm({ ...hostelForm, feeStructure: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Hostel Rulebook (PDF)</label>
                <label className="flex items-center justify-center gap-2 h-9 px-3 rounded-xl border border-dashed border-border bg-muted/20 hover:bg-muted/40 cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="text-muted-foreground truncate max-w-[180px]">
                    {ruleBookFile ? ruleBookFile.name : "Select PDF"}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) setRuleBookFile(e.target.files[0]);
                    }}
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border shrink-0">
                <button
                  type="button"
                  onClick={() => setIsHostelModalOpen(false)}
                  className="h-8 px-3.5 rounded-xl border border-border text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-8 px-4 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Profile</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: MESS MENU EDITOR                                                 */}
      {/* ========================================================================= */}
      {isMessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-2xl space-y-4 text-foreground max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-border/80 pb-3 shrink-0">
              <h2 className="text-base font-bold truncate pr-2">
                {editingMess ? "Update Daily Menu" : "Seed Daily Meal Schedule"}
              </h2>
              <button
                onClick={() => setIsMessModalOpen(false)}
                className="p-1 rounded-lg text-muted-foreground hover:bg-muted shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMess} className="space-y-3.5 text-xs overflow-y-auto pr-1 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold">Hostel Block *</label>
                  <select
                    value={messForm.hostelCode}
                    onChange={(e) => setMessForm({ ...messForm, hostelCode: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background font-mono outline-none cursor-pointer"
                  >
                    <option value="ALL">All Dining Halls</option>
                    {availableHostelCodes.map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">Day of Week *</label>
                  <select
                    value={messForm.dayOfWeek}
                    onChange={(e) => setMessForm({ ...messForm, dayOfWeek: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none cursor-pointer"
                  >
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-primary">Breakfast *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Masala Dosa, Sambar, Boiled Eggs, Tea"
                  value={messForm.breakfast}
                  onChange={(e) => setMessForm({ ...messForm, breakfast: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-emerald-600 dark:text-emerald-400">Lunch *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jeera Rice, Chapati, Dal, Paneer Butter Masala"
                  value={messForm.lunch}
                  onChange={(e) => setMessForm({ ...messForm, lunch: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-amber-600 dark:text-amber-400">Evening Tea & Snacks</label>
                <input
                  type="text"
                  placeholder="e.g. Samosa / Veg Cutlet, Tea"
                  value={messForm.snacks}
                  onChange={(e) => setMessForm({ ...messForm, snacks: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Dinner *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rice, Roti, Chicken Curry / Shahi Paneer, Dessert"
                  value={messForm.dinner}
                  onChange={(e) => setMessForm({ ...messForm, dinner: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Dietary Note / Feast Advisory</label>
                <input
                  type="text"
                  placeholder="e.g. Special festive dinner / Jain counter ready"
                  value={messForm.specialNote}
                  onChange={(e) => setMessForm({ ...messForm, specialNote: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border shrink-0">
                <button
                  type="button"
                  onClick={() => setIsMessModalOpen(false)}
                  className="h-8 px-3.5 rounded-xl border border-border text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-8 px-4 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Menu</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}