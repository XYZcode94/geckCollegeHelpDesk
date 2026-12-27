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
  FileText,
  Mail,
  User,
  X,
  AlertCircle,
  Layers,
  Clock,
  Link as LinkIcon,
} from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmDialog";

interface CampusFeatureItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  bannerImage?: string | null;
  actionUrl?: string | null;
  actionLabel?: string | null;
  highlights: string[];
  scheduleData?: {
    heading: string;
    items: Array<{ label: string; value: string }>;
  };
  coordinator?: {
    name: string;
    role: string;
    email: string;
    phone: string;
  };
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

const FEATURE_CATEGORIES = [
  "Facility",
  "Technical Club",
  "Robotics Club",
  "Cultural Club",
  "Athletic Club",
  "Literary Club",
];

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
  const confirm = useConfirm();
  const [activeTab, setActiveTab] = useState<"FEATURES" | "HOSTELS" | "MESS">("FEATURES");
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  // Data State
  const [features, setFeatures] = useState<CampusFeatureItem[]>([]);
  const [hostels, setHostels] = useState<HostelDetailItem[]>([]);
  const [availableHostelCodes, setAvailableHostelCodes] = useState<string[]>([]);
  const [messMenus, setMessMenus] = useState<MessMenuItem[]>([]);

  // Search & Filters
  const [search, setSearch] = useState("");
  const [selectedFeatureCategory, setSelectedFeatureCategory] = useState("ALL");
  const [selectedMessDay, setSelectedMessDay] = useState("ALL");
  const [selectedHostelFilter, setSelectedHostelFilter] = useState("ALL");

  // Modal State
  const [isFeatureModalOpen, setIsFeatureModalOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState<CampusFeatureItem | null>(null);

  const [isHostelModalOpen, setIsHostelModalOpen] = useState(false);
  const [editingHostel, setEditingHostel] = useState<HostelDetailItem | null>(null);

  const [isMessModalOpen, setIsMessModalOpen] = useState(false);
  const [editingMess, setEditingMess] = useState<MessMenuItem | null>(null);

  const [saving, setSaving] = useState(false);

  // File Upload State
  const [facilityBannerFile, setFacilityBannerFile] = useState<File | null>(null);
  const [ruleBookFile, setRuleBookFile] = useState<File | null>(null);

  // Form States
  const [featureForm, setFeatureForm] = useState({
    name: "",
    slug: "",
    category: FEATURE_CATEGORIES[0],
    tagline: "",
    description: "",
    actionUrl: "",
    actionLabel: "",
    highlightsString: "",
    scheduleHeading: "Capacity & Operating Timings",
    scheduleItem1Label: "Hours / Timings",
    scheduleItem1Value: "Daily (08:00 AM - 08:00 PM)",
    scheduleItem2Label: "Venue / Block",
    scheduleItem2Value: "Main Campus Block",
    coordName: "",
    coordRole: "Faculty In-Charge",
    coordEmail: "",
    coordPhone: "+91 1800-001-9911",
  });

  const [hostelForm, setHostelForm] = useState({
    hostelCode: "",
    overview: "",
    amenities: "",
    roomTypes: "Single, Double, Triple Occupancy",
    feeStructure: "",
  });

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
        setFeatures(data.features || []);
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

  // ─────────────────────────────────────────────────────────────────────────────
  // FEATURE HANDLERS
  // ─────────────────────────────────────────────────────────────────────────────
  const openCreateFeature = () => {
    setEditingFeature(null);
    setFacilityBannerFile(null);
    setFeatureForm({
      name: "",
      slug: "",
      category: FEATURE_CATEGORIES[0],
      tagline: "",
      description: "",
      actionUrl: "",
      actionLabel: "",
      highlightsString: "",
      scheduleHeading: "Capacity & Operating Timings",
      scheduleItem1Label: "Hours / Timings",
      scheduleItem1Value: "Daily (08:00 AM - 08:00 PM)",
      scheduleItem2Label: "Venue / Block",
      scheduleItem2Value: "Main Campus Block",
      coordName: "",
      coordRole: "Faculty In-Charge",
      coordEmail: "",
      coordPhone: "+91 1800-001-9911",
    });
    setIsFeatureModalOpen(true);
  };

  const openEditFeature = (item: CampusFeatureItem) => {
    setEditingFeature(item);
    setFacilityBannerFile(null);
    const schedItems = item.scheduleData?.items || [];
    const highlightsArr = Array.isArray(item.highlights) ? item.highlights : [];

    setFeatureForm({
      name: item.name || "",
      slug: item.slug || "",
      category: item.category || FEATURE_CATEGORIES[0],
      tagline: item.tagline || "",
      description: item.description || "",
      actionUrl: item.actionUrl || "",
      actionLabel: item.actionLabel || "",
      highlightsString: highlightsArr.join(", "),
      scheduleHeading: item.scheduleData?.heading || "Capacity & Operating Timings",
      scheduleItem1Label: schedItems[0]?.label || "Hours / Schedule",
      scheduleItem1Value: schedItems[0]?.value || "",
      scheduleItem2Label: schedItems[1]?.label || "Capacity / Stats",
      scheduleItem2Value: schedItems[1]?.value || "",
      coordName: item.coordinator?.name || "",
      coordRole: item.coordinator?.role || "In-Charge",
      coordEmail: item.coordinator?.email || "",
      coordPhone: item.coordinator?.phone || "+91 1800-001-9911",
    });
    setIsFeatureModalOpen(true);
  };

  const handleSaveFeature = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setActionError(null);

    try {
      let bannerImage = editingFeature?.bannerImage || null;

      if (facilityBannerFile) {
        const uploadData = new FormData();
        uploadData.append("file", facilityBannerFile);
        uploadData.append("folder", "campus-facilities");

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: uploadData,
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok || !uploadJson.success) {
          throw new Error(uploadJson.message || "Failed to upload banner.");
        }
        bannerImage = uploadJson.url || uploadJson.fileUrl;
      }

      const highlights = featureForm.highlightsString
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const items: Array<{ label: string; value: string }> = [];
      if (featureForm.scheduleItem1Label.trim() && featureForm.scheduleItem1Value.trim()) {
        items.push({
          label: featureForm.scheduleItem1Label.trim(),
          value: featureForm.scheduleItem1Value.trim(),
        });
      }
      if (featureForm.scheduleItem2Label.trim() && featureForm.scheduleItem2Value.trim()) {
        items.push({
          label: featureForm.scheduleItem2Label.trim(),
          value: featureForm.scheduleItem2Value.trim(),
        });
      }

      const payload = {
        name: featureForm.name.trim(),
        slug: featureForm.slug.trim().toLowerCase(),
        category: featureForm.category,
        tagline: featureForm.tagline.trim(),
        description: featureForm.description.trim(),
        bannerImage,
        actionUrl: featureForm.actionUrl.trim() || null,
        actionLabel: featureForm.actionLabel.trim() || null,
        highlights,
        scheduleData: {
          heading: featureForm.scheduleHeading.trim() || "Capacity & Specifications",
          items,
        },
        coordinator: {
          name: featureForm.coordName.trim() || "In-Charge",
          role: featureForm.coordRole.trim() || "Faculty Coordinator",
          email: featureForm.coordEmail.trim().toLowerCase(),
          phone: featureForm.coordPhone.trim(),
        },
      };

      const url = editingFeature
        ? `/api/staff/webmaster/campus?type=feature&id=${editingFeature.id}`
        : "/api/staff/webmaster/campus?type=feature";

      const method = editingFeature ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save record.");
      }

      setIsFeatureModalOpen(false);
      await fetchData();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error saving record.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFeature = async (id: string, name: string) => {
    const ok = await confirm({
      title: "Delete campus feature?",
      description: `Delete "${name}"? This removes its dedicated public page.`,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/staff/webmaster/campus?type=feature&id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeatures((prev) => prev.filter((f) => f.id !== id));
      } else {
        throw new Error(data.message || "Failed to delete record.");
      }
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Failed to delete record.");
    }
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // HOSTEL HANDLERS
  // ─────────────────────────────────────────────────────────────────────────────
  const openCreateHostel = () => {
    setEditingHostel(null);
    setRuleBookFile(null);
    setHostelForm({
      hostelCode: availableHostelCodes[0] || "BH-1",
      overview: "",
      amenities: "Wi-Fi, 24/7 Security, RO Drinking Water, Power Backup, Gym",
      roomTypes: "Single, Double, Triple Occupancy",
      feeStructure: "Rs. 24,000 / semester",
    });
    setIsHostelModalOpen(true);
  };

  const openEditHostel = (hostel: HostelDetailItem) => {
    setEditingHostel(hostel);
    setRuleBookFile(null);
    setHostelForm({
      hostelCode: hostel.hostelCode,
      overview: hostel.overview || "",
      amenities: hostel.amenities || "",
      roomTypes: hostel.roomTypes || "Single, Double, Triple Occupancy",
      feeStructure: hostel.feeStructure || "",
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
        hostelCode: hostelForm.hostelCode.trim().toUpperCase(),
        overview: hostelForm.overview.trim(),
        amenities: hostelForm.amenities.trim(),
        roomTypes: hostelForm.roomTypes.trim() || null,
        feeStructure: hostelForm.feeStructure.trim() || null,
        ruleBookUrl,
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
      await fetchData();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error saving hostel profile.");
    } finally {
      setSaving(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // MESS MENU HANDLERS
  // ─────────────────────────────────────────────────────────────────────────────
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

  const openEditMess = (menu: MessMenuItem) => {
    setEditingMess(menu);
    setMessForm({
      hostelCode: menu.hostelCode,
      dayOfWeek: menu.dayOfWeek,
      breakfast: menu.breakfast || "",
      lunch: menu.lunch || "",
      snacks: menu.snacks || "",
      dinner: menu.dinner || "",
      specialNote: menu.specialNote || "",
    });
    setIsMessModalOpen(true);
  };

  const handleSaveMess = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setActionError(null);

    try {
      const payload = {
        hostelCode: messForm.hostelCode.trim().toUpperCase(),
        dayOfWeek: messForm.dayOfWeek,
        breakfast: messForm.breakfast.trim(),
        lunch: messForm.lunch.trim(),
        snacks: messForm.snacks.trim() || null,
        dinner: messForm.dinner.trim(),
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
      await fetchData();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error saving mess menu.");
    } finally {
      setSaving(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // FILTERING
  // ─────────────────────────────────────────────────────────────────────────────
  const filteredFeatures = useMemo(() => {
    return features.filter((f) => {
      const q = search.toLowerCase();
      const matchesSearch =
        f.name.toLowerCase().includes(q) ||
        f.slug.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        (f.coordinator?.name && f.coordinator.name.toLowerCase().includes(q));

      const matchesCat = selectedFeatureCategory === "ALL" || f.category === selectedFeatureCategory;
      return matchesSearch && matchesCat;
    });
  }, [features, search, selectedFeatureCategory]);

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
            <span className="truncate">Campus Infrastructure, Living &amp; Student Life</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground truncate">
            Campus Features &amp; Living CMS
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5 max-w-2xl">
            Manage public facility landing pages, technical clubs, residential hostels, and dining schedules.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          {activeTab === "FEATURES" && (
            <button
              onClick={openCreateFeature}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 sm:px-3.5 sm:py-2 min-h-11 sm:min-h-0 w-full sm:w-auto text-xs font-bold text-primary-foreground hover:opacity-90 shadow-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Create Page</span>
            </button>
          )}

          {activeTab === "HOSTELS" && (
            <button
              onClick={openCreateHostel}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 sm:px-3.5 sm:py-2 min-h-11 sm:min-h-0 w-full sm:w-auto text-xs font-bold text-primary-foreground hover:opacity-90 shadow-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Configure Hostel</span>
            </button>
          )}

          {activeTab === "MESS" && (
            <button
              onClick={openCreateMess}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 sm:px-3.5 sm:py-2 min-h-11 sm:min-h-0 w-full sm:w-auto text-xs font-bold text-primary-foreground hover:opacity-90 shadow-xs cursor-pointer"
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
          onClick={() => setActiveTab("FEATURES")}
          className={`pb-3 px-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition cursor-pointer shrink-0 ${
            activeTab === "FEATURES"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Campus Features &amp; Clubs ({features.length})</span>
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
      {/* TAB 1: ALL CAMPUS FEATURES (Facilities + Clubs Unified)                   */}
      {/* ========================================================================= */}
      {activeTab === "FEATURES" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card border border-border p-3 rounded-2xl shadow-xs">
            <div className="relative flex-1 min-w-0 sm:min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search facility name, club, coordinator..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-11 sm:h-9 pl-9 pr-3 border border-input rounded-xl bg-background text-base sm:text-xs outline-none focus:border-primary"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="h-3.5 w-3.5 text-muted-foreground hidden sm:block" />
              <select
                value={selectedFeatureCategory}
                onChange={(e) => setSelectedFeatureCategory(e.target.value)}
                className="flex-1 sm:flex-initial h-11 sm:h-9 px-3 text-base sm:text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer"
              >
                <option value="ALL">All Categories</option>
                {FEATURE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                onClick={fetchData}
                disabled={loading}
                className="h-11 w-11 sm:h-9 sm:w-9 flex items-center justify-center rounded-xl border border-border hover:bg-muted text-muted-foreground transition shrink-0 cursor-pointer"
                title="Refresh"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span>Loading campus records...</span>
            </div>
          ) : filteredFeatures.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-xs text-muted-foreground">
              No campus pages configured yet. Click &quot;Create Page&quot; to begin.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {filteredFeatures.map((feat) => (
                <div
                  key={feat.id}
                  className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs flex flex-col justify-between hover:border-primary/40 transition min-w-0"
                >
                  {feat.bannerImage ? (
                    <div className="relative w-full h-32 bg-muted overflow-hidden border-b border-border">
                      <img
                        src={feat.bannerImage}
                        alt={feat.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold">
                        {feat.category}
                      </span>
                    </div>
                  ) : (
                    <div className="p-4 sm:p-5 pb-0">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-bold">
                        {feat.category}
                      </span>
                    </div>
                  )}

                  <div className="p-4 sm:p-5 space-y-3 min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-foreground mt-1 truncate">{feat.name}</h3>
                        <code className="text-[10px] text-muted-foreground font-mono block truncate">
                          /campus/{feat.slug}
                        </code>
                      </div>
                    </div>

                    {feat.tagline && (
                      <p className="text-xs font-semibold text-primary line-clamp-1">{feat.tagline}</p>
                    )}

                    <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed break-words">
                      {feat.description}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-border/60 text-xs">
                      {feat.coordinator?.name && (
                        <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
                          <User className="h-3 w-3 text-primary shrink-0" />
                          <span className="truncate">In-Charge: <strong className="text-foreground">{feat.coordinator.name}</strong></span>
                        </div>
                      )}
                      {feat.coordinator?.email && (
                        <div className="flex items-center gap-1.5 text-muted-foreground text-[11px] min-w-0">
                          <Mail className="h-3 w-3 shrink-0" />
                          <span className="truncate">{feat.coordinator.email}</span>
                        </div>
                      )}
                      {feat.highlights && feat.highlights.length > 0 && (
                        <div className="text-[11px] text-muted-foreground truncate pt-0.5">
                          <span className="font-semibold text-foreground">{feat.highlights.length} Items:</span> {feat.highlights.join(", ")}
                        </div>
                      )}
                      {feat.actionUrl && (
                        <div className="flex items-center gap-1.5 text-[11px] text-primary truncate pt-0.5">
                          <LinkIcon className="h-3 w-3 shrink-0" />
                          <span className="truncate font-medium">{feat.actionLabel || "Action Route"}: {feat.actionUrl}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 pt-0 flex items-center justify-between border-t border-border/60 mt-auto gap-2">
                    <a
                      href={`/campus/${feat.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline truncate"
                    >
                      <span className="truncate">Live Page</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditFeature(feat)}
                        className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                        title="Edit Record"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFeature(feat.id, feat.name)}
                        className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                        title="Delete Record"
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
      {/* TAB 2: HOSTEL LIVING PROFILE MANAGEMENT                                  */}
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
                        type="button"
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
      {/* TAB 3: MESS MENU ROTATING SCHEDULE                                       */}
      {/* ========================================================================= */}
      {activeTab === "MESS" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card border border-border p-3 rounded-2xl shadow-xs">
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-muted-foreground shrink-0">Hall:</span>
                <select
                  value={selectedHostelFilter}
                  onChange={(e) => setSelectedHostelFilter(e.target.value)}
                  className="flex-1 sm:flex-initial h-11 sm:h-9 px-3 text-base sm:text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer min-w-0"
                >
                  <option value="ALL">All Hostels</option>
                  {availableHostelCodes.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-muted-foreground sm:ml-2 shrink-0">Day:</span>
                <select
                  value={selectedMessDay}
                  onChange={(e) => setSelectedMessDay(e.target.value)}
                  className="flex-1 sm:flex-initial h-11 sm:h-9 px-3 text-base sm:text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer min-w-0"
                >
                  <option value="ALL">All Days</option>
                  {DAYS_OF_WEEK.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={fetchData}
              disabled={loading}
              className="h-11 w-11 sm:h-9 sm:w-9 flex items-center justify-center rounded-xl border border-border hover:bg-muted text-muted-foreground transition self-end sm:self-auto shrink-0 cursor-pointer"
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
                        type="button"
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
                          <span className="font-bold text-amber-600 dark:text-amber-400 block text-[11px] mb-0.5">Snacks &amp; Tea</span>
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
      {/* MODAL 1: CAMPUS FEATURE (FACILITY & CLUB) EDITOR                          */}
      {/* ========================================================================= */}
      {isFeatureModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-2xl space-y-4 text-foreground max-h-[90dvh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/80 pb-3 shrink-0">
              <h2 className="text-base font-bold truncate pr-2">
                {editingFeature ? `Edit ${editingFeature.name}` : "Create Campus Landing Page"}
              </h2>
              <button
                type="button"
                onClick={() => setIsFeatureModalOpen(false)}
                className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted shrink-0 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFeature} className="space-y-4 text-xs overflow-y-auto overscroll-contain pr-1 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold">Page Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Coding Club or Central Library"
                    value={featureForm.name}
                    onChange={(e) =>
                      setFeatureForm({
                        ...featureForm,
                        name: e.target.value,
                        slug: !editingFeature
                          ? e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
                          : featureForm.slug,
                      })
                    }
                    className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">URL Slug *</label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingFeature)}
                    placeholder="e.g. coding-club"
                    value={featureForm.slug}
                    onChange={(e) => setFeatureForm({ ...featureForm, slug: e.target.value })}
                    className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background font-mono text-base sm:text-xs outline-none focus:border-primary disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold">Category *</label>
                  <select
                    value={featureForm.category}
                    onChange={(e) => setFeatureForm({ ...featureForm, category: e.target.value })}
                    className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none cursor-pointer"
                  >
                    {FEATURE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">Banner Image</label>
                  <label className="flex items-center justify-center gap-2 h-11 sm:h-9 px-3 rounded-xl border border-dashed border-border bg-muted/20 hover:bg-muted/40 cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground truncate max-w-[180px]">
                      {facilityBannerFile
                        ? facilityBannerFile.name
                        : editingFeature?.bannerImage
                        ? "Change Banner"
                        : "Upload Banner"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) setFacilityBannerFile(e.target.files[0]);
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Action Link & Label */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border/80 pt-3">
                <div className="space-y-1">
                  <label className="font-semibold">Portal / Registration URL</label>
                  <input
                    type="text"
                    placeholder="e.g. /hostel/register or https://..."
                    value={featureForm.actionUrl}
                    onChange={(e) => setFeatureForm({ ...featureForm, actionUrl: e.target.value })}
                    className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background font-mono text-base sm:text-[11px] outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">Custom Button Label</label>
                  <input
                    type="text"
                    placeholder="e.g. Apply for Room, Join Club"
                    value={featureForm.actionLabel}
                    onChange={(e) => setFeatureForm({ ...featureForm, actionLabel: e.target.value })}
                    className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-[11px] outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Tagline</label>
                <input
                  type="text"
                  placeholder="e.g. Competitive Programming & Dev Collective"
                  value={featureForm.tagline}
                  onChange={(e) => setFeatureForm({ ...featureForm, tagline: e.target.value })}
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Detailed Description *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Comprehensive description of the charter, labs, equipment, or service policies..."
                  value={featureForm.description}
                  onChange={(e) => setFeatureForm({ ...featureForm, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Highlights &amp; Amenities (Comma Separated)</label>
                <input
                  type="text"
                  placeholder="Weekly Hackathons, ICPC Prep, Peer Mentoring, Linux Lab"
                  value={featureForm.highlightsString}
                  onChange={(e) => setFeatureForm({ ...featureForm, highlightsString: e.target.value })}
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none"
                />
              </div>

              <div className="border-t border-border/80 pt-3 space-y-2.5">
                <span className="font-bold text-foreground flex items-center gap-1.5 text-[11px]">
                  <Clock className="h-3.5 w-3.5 text-primary" /> Operating Hours &amp; Venue Specs
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground">Specification 1</label>
                    <input
                      type="text"
                      placeholder="e.g. Weekly Meetup"
                      value={featureForm.scheduleItem1Label}
                      onChange={(e) => setFeatureForm({ ...featureForm, scheduleItem1Label: e.target.value })}
                      className="w-full h-11 sm:h-8 px-2.5 rounded-lg border border-input bg-background text-base sm:text-[11px]"
                    />
                    <input
                      type="text"
                      placeholder="e.g. Saturdays 05:00 PM - 07:30 PM"
                      value={featureForm.scheduleItem1Value}
                      onChange={(e) => setFeatureForm({ ...featureForm, scheduleItem1Value: e.target.value })}
                      className="w-full h-11 sm:h-8 px-2.5 rounded-lg border border-input bg-background text-base sm:text-[11px]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground">Specification 2</label>
                    <input
                      type="text"
                      placeholder="e.g. Meeting Hub"
                      value={featureForm.scheduleItem2Label}
                      onChange={(e) => setFeatureForm({ ...featureForm, scheduleItem2Label: e.target.value })}
                      className="w-full h-11 sm:h-8 px-2.5 rounded-lg border border-input bg-background text-base sm:text-[11px]"
                    />
                    <input
                      type="text"
                      placeholder="e.g. Computer Science Lab Block"
                      value={featureForm.scheduleItem2Value}
                      onChange={(e) => setFeatureForm({ ...featureForm, scheduleItem2Value: e.target.value })}
                      className="w-full h-11 sm:h-8 px-2.5 rounded-lg border border-input bg-background text-base sm:text-[11px]"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-border/80 pt-3 space-y-2.5">
                <span className="font-bold text-foreground flex items-center gap-1.5 text-[11px]">
                  <User className="h-3.5 w-3.5 text-primary" /> Faculty / Student In-Charge
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Name: Dr. Niraj Kumar"
                    value={featureForm.coordName}
                    onChange={(e) => setFeatureForm({ ...featureForm, coordName: e.target.value })}
                    className="w-full h-11 sm:h-8 px-2.5 rounded-lg border border-input bg-background text-base sm:text-[11px]"
                  />
                  <input
                    type="text"
                    placeholder="Role: Faculty Advisor"
                    value={featureForm.coordRole}
                    onChange={(e) => setFeatureForm({ ...featureForm, coordRole: e.target.value })}
                    className="w-full h-11 sm:h-8 px-2.5 rounded-lg border border-input bg-background text-base sm:text-[11px]"
                  />
                  <input
                    type="email"
                    placeholder="Email: advisor@gec.ac.in"
                    value={featureForm.coordEmail}
                    onChange={(e) => setFeatureForm({ ...featureForm, coordEmail: e.target.value })}
                    className="w-full h-11 sm:h-8 px-2.5 rounded-lg border border-input bg-background text-base sm:text-[11px]"
                  />
                  <input
                    type="tel"
                    placeholder="Phone: +91 94734 41937"
                    value={featureForm.coordPhone}
                    onChange={(e) => setFeatureForm({ ...featureForm, coordPhone: e.target.value })}
                    className="w-full h-11 sm:h-8 px-2.5 rounded-lg border border-input bg-background text-base sm:text-[11px]"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-border shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFeatureModalOpen(false)}
                  className="h-11 sm:h-9 px-4 rounded-xl border border-border text-muted-foreground hover:text-foreground w-full sm:w-auto cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-11 sm:h-9 px-4 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2 w-full sm:w-auto cursor-pointer"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{editingFeature ? "Save Changes" : "Create Page"}</span>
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
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-2xl space-y-4 text-foreground max-h-[90dvh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/80 pb-3 shrink-0">
              <h2 className="text-base font-bold truncate pr-2">
                {editingHostel ? `Edit ${editingHostel.hostelCode} Profile` : "Configure Hostel Profile"}
              </h2>
              <button
                type="button"
                onClick={() => setIsHostelModalOpen(false)}
                className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted shrink-0 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveHostel} className="space-y-4 text-xs overflow-y-auto overscroll-contain pr-1 flex-1">
              <div className="space-y-1">
                <label className="font-semibold">Hostel Block Identifier *</label>
                <select
                  disabled={Boolean(editingHostel)}
                  value={hostelForm.hostelCode}
                  onChange={(e) => setHostelForm({ ...hostelForm, hostelCode: e.target.value })}
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background font-mono text-base sm:text-xs outline-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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
                  className="w-full p-2.5 rounded-xl border border-input bg-background text-base sm:text-xs outline-none resize-none focus:border-primary"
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
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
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
                    className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold">Annual Fee Schedule</label>
                  <input
                    type="text"
                    placeholder="e.g. Rs. 24,000 / sem"
                    value={hostelForm.feeStructure}
                    onChange={(e) => setHostelForm({ ...hostelForm, feeStructure: e.target.value })}
                    className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Hostel Rulebook (PDF)</label>
                <label className="flex items-center justify-center gap-2 h-11 sm:h-9 px-3 rounded-xl border border-dashed border-border bg-muted/20 hover:bg-muted/40 cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="text-muted-foreground truncate max-w-[180px]">
                    {ruleBookFile
                      ? ruleBookFile.name
                      : editingHostel?.ruleBookUrl
                      ? "Replace PDF"
                      : "Select PDF"}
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

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-border shrink-0">
                <button
                  type="button"
                  onClick={() => setIsHostelModalOpen(false)}
                  className="h-11 sm:h-9 px-4 rounded-xl border border-border text-muted-foreground hover:text-foreground w-full sm:w-auto cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-11 sm:h-9 px-4 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2 w-full sm:w-auto cursor-pointer"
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
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-2xl space-y-4 text-foreground max-h-[90dvh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/80 pb-3 shrink-0">
              <h2 className="text-base font-bold truncate pr-2">
                {editingMess ? "Update Daily Menu" : "Seed Daily Meal Schedule"}
              </h2>
              <button
                type="button"
                onClick={() => setIsMessModalOpen(false)}
                className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted shrink-0 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMess} className="space-y-3.5 text-xs overflow-y-auto overscroll-contain pr-1 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold">Hostel Block *</label>
                  <select
                    disabled={Boolean(editingMess)}
                    value={messForm.hostelCode}
                    onChange={(e) => setMessForm({ ...messForm, hostelCode: e.target.value })}
                    className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background font-mono text-base sm:text-xs outline-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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
                    disabled={Boolean(editingMess)}
                    value={messForm.dayOfWeek}
                    onChange={(e) => setMessForm({ ...messForm, dayOfWeek: e.target.value })}
                    className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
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
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-amber-600 dark:text-amber-400">Evening Tea &amp; Snacks</label>
                <input
                  type="text"
                  placeholder="e.g. Samosa / Veg Cutlet, Tea"
                  value={messForm.snacks}
                  onChange={(e) => setMessForm({ ...messForm, snacks: e.target.value })}
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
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
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Dietary Note / Feast Advisory</label>
                <input
                  type="text"
                  placeholder="e.g. Special festive dinner / Jain counter ready"
                  value={messForm.specialNote}
                  onChange={(e) => setMessForm({ ...messForm, specialNote: e.target.value })}
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-border shrink-0">
                <button
                  type="button"
                  onClick={() => setIsMessModalOpen(false)}
                  className="h-11 sm:h-9 px-4 rounded-xl border border-border text-muted-foreground hover:text-foreground w-full sm:w-auto cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-11 sm:h-9 px-4 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2 w-full sm:w-auto cursor-pointer"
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