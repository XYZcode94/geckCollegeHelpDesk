"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  UserPlus,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
  RefreshCw,
  Mail,
  Building2,
  Calendar,
  Filter,
  CheckCheck,
  Sliders,
  Save,
  PlusCircle,
  BellRing,
  AlertTriangle,
  Tag,
  Loader2,
  FileText,
  Image as ImageIcon,
  Paperclip,
  ExternalLink,
  X,
  LogOut,
} from "lucide-react";
import { CreateStaffModal } from "@/components/admin/CreateStaffModal";
import { StaffDirectory } from "@/components/admin/StaffDirectory";

interface Inquiry {
  id: string;
  fullName: string;
  email: string;
  department: string;
  subject: string;
  message: string;
  status: "PENDING" | "RESOLVED";
  createdAt: string;
}

interface FacilityStatus {
  id: string;
  facilityId: string;
  facilityName: string;
  currentDetail: string;
  status: string;
}

interface Notice {
  id: string;
  title: string;
  description: string;
  category: string;
  isImportant: boolean;
  fileUrl?: string | null;
  fileType?: string | null;
  date: string;
}

export default function AdminDashboardPage() {
  // Staff Modal & Refresh States
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [staffRefreshKey, setStaffRefreshKey] = useState(0);

  // Inquiries State
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | "PENDING" | "RESOLVED">("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Facility Status State
  const [facilityStatuses, setFacilityStatuses] = useState<FacilityStatus[]>([]);
  const [facilitiesLoading, setFacilitiesLoading] = useState(true);
  const [savingFacilityId, setSavingFacilityId] = useState<string | null>(null);

  // Notices State
  const [notices, setNotices] = useState<Notice[]>([]);
  const [noticesLoading, setNoticesLoading] = useState(true);
  const [isPublishingNotice, setIsPublishingNotice] = useState(false);
  const [deletingNoticeId, setDeletingNoticeId] = useState<string | null>(null);

  // Attachment Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [noticeForm, setNoticeForm] = useState({
    title: "",
    description: "",
    category: "Academics",
    isImportant: false,
  });

  const fetchInquiries = async () => {
    setLoadingInquiries(true);
    try {
      const res = await fetch("/api/contact");
      const data = await res.json();
      if (Array.isArray(data)) {
        setInquiries(data);
      } else if (data?.success && Array.isArray(data.data)) {
        setInquiries(data.data);
      } else if (Array.isArray(data?.inquiries)) {
        setInquiries(data.inquiries);
      } else {
        setInquiries([]);
      }
    } catch (err) {
      console.error("Failed to fetch inquiries:", err);
      setInquiries([]);
    } finally {
      setLoadingInquiries(false);
    }
  };

  const fetchFacilityStatuses = async () => {
    setFacilitiesLoading(true);
    try {
      const res = await fetch("/api/status");
      const data = await res.json();
      if (Array.isArray(data)) {
        setFacilityStatuses(data);
      } else if (data?.success && Array.isArray(data.data)) {
        setFacilityStatuses(data.data);
      } else if (Array.isArray(data?.facilities)) {
        setFacilityStatuses(data.facilities);
      } else {
        setFacilityStatuses([]);
      }
    } catch (err) {
      console.error("Failed to fetch campus facility status:", err);
      setFacilityStatuses([]);
    } finally {
      setFacilitiesLoading(false);
    }
  };

  const fetchNotices = async () => {
    setNoticesLoading(true);
    try {
      const res = await fetch("/api/notices");
      const data = await res.json();
      if (Array.isArray(data)) {
        setNotices(data);
      } else if (data?.success && Array.isArray(data.data)) {
        setNotices(data.data);
      } else if (Array.isArray(data?.notices)) {
        setNotices(data.notices);
      } else {
        setNotices([]);
      }
    } catch (err) {
      console.error("Failed to fetch notices:", err);
      setNotices([]);
    } finally {
      setNoticesLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
    fetchFacilityStatuses();
    fetchNotices();
  }, []);

  const refreshAll = () => {
    fetchInquiries();
    fetchFacilityStatuses();
    fetchNotices();
    setStaffRefreshKey((k) => k + 1);
  };

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeForm.title || !noticeForm.description) {
      alert("Please fill in both title and description.");
      return;
    }

    setIsPublishingNotice(true);
    try {
      let fileUrl = null;
      let fileType = null;

      if (selectedFile) {
        const fileData = new FormData();
        fileData.append("file", selectedFile);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: fileData,
        });

        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok || !uploadJson.success) {
          throw new Error(uploadJson.message || "File upload failed.");
        }

        fileUrl = uploadJson.fileUrl;
        fileType = uploadJson.fileType;
      }

      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...noticeForm,
          fileUrl,
          fileType,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setNotices((prev) => (Array.isArray(prev) ? [data.data, ...prev] : [data.data]));
        setNoticeForm({
          title: "",
          description: "",
          category: "Academics",
          isImportant: false,
        });
        setSelectedFile(null);
      } else {
        alert(data.message || "Failed to publish notice.");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error publishing notice";
      console.error("Failed to post notice:", err);
      alert(msg);
    } finally {
      setIsPublishingNotice(false);
    }
  };

  const handleDeleteNotice = async (id: string) => {
    if (!confirm("Are you sure you want to delete this notice?")) return;

    setDeletingNoticeId(id);
    try {
      const res = await fetch(`/api/notices/${id}`, { method: "DELETE" });
      if (res.ok) {
        setNotices((prev) => (Array.isArray(prev) ? prev.filter((n) => n.id !== id) : []));
      }
    } catch (err) {
      console.error("Failed to delete notice:", err);
    } finally {
      setDeletingNoticeId(null);
    }
  };

  const handleFacilityInputChange = (facilityId: string, field: "currentDetail" | "status", value: string) => {
    setFacilityStatuses((prev) =>
      Array.isArray(prev)
        ? prev.map((item) => (item.facilityId === facilityId ? { ...item, [field]: value } : item))
        : []
    );
  };

  const handleFacilityUpdate = async (facilityId: string) => {
    const targetFacility = facilityStatuses.find((f) => f.facilityId === facilityId);
    if (!targetFacility) return;

    setSavingFacilityId(facilityId);
    try {
      await fetch("/api/status", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facilityId,
          currentDetail: targetFacility.currentDetail,
          status: targetFacility.status,
        }),
      });
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setSavingFacilityId(null);
    }
  };

  const toggleInquiryStatus = async (id: string, currentStatus: "PENDING" | "RESOLVED") => {
    const newStatus = currentStatus === "PENDING" ? "RESOLVED" : "PENDING";
    setUpdatingId(id);

    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setInquiries((prev) =>
          Array.isArray(prev)
            ? prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
            : []
        );
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteInquiry = async (id: string) => {
    if (!confirm("Are you sure you want to delete this inquiry record?")) return;
    try {
      const res = await fetch(`/api/inquiries/${id}`, { method: "DELETE" });
      if (res.ok) {
        setInquiries((prev) => (Array.isArray(prev) ? prev.filter((item) => item.id !== id) : []));
      }
    } catch (err) {
      console.error("Failed to delete inquiry:", err);
    }
  };

  const safeInquiries = Array.isArray(inquiries) ? inquiries : [];
  const safeNotices = Array.isArray(notices) ? notices : [];
  const safeFacilityStatuses = Array.isArray(facilityStatuses) ? facilityStatuses : [];

  const filteredInquiries = useMemo(() => {
    return safeInquiries.filter((item) => {
      const matchesSearch =
        item.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.message?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesDept = selectedDept === "ALL" || item.department === selectedDept;
      const matchesStatus = selectedStatus === "ALL" || item.status === selectedStatus;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [safeInquiries, searchQuery, selectedDept, selectedStatus]);

  const stats = useMemo(() => {
    return {
      total: safeInquiries.length,
      pending: safeInquiries.filter((i) => i.status === "PENDING").length,
      resolved: safeInquiries.filter((i) => i.status === "RESOLVED").length,
      noticeCount: safeNotices.length,
    };
  }, [safeInquiries, safeNotices]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors">
      {/* Top Header */}
      <header className="border-b border-border bg-card py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-semibold text-primary">
              Executive Console
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Administration & Operations
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Super Admin workspace for managing staff, public notices, campus status, and student inquiries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => setIsStaffModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <UserPlus className="h-4 w-4" />
              <span>Add New Staff</span>
            </button>

            <button
              onClick={refreshAll}
              disabled={loadingInquiries || facilitiesLoading || noticesLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/50 px-3.5 py-2 text-xs font-semibold hover:bg-muted transition-colors disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  loadingInquiries || facilitiesLoading || noticesLoading ? "animate-spin" : ""
                }`}
              />
              Refresh All
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-12">
        {/* Metric Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Inquiries</span>
            <p className="mt-2 text-3xl font-extrabold">{stats.total}</p>
          </div>
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 shadow-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Action Required
            </span>
            <p className="mt-2 text-3xl font-extrabold text-amber-600 dark:text-amber-400">{stats.pending}</p>
          </div>
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5 shadow-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Resolved Cases
            </span>
            <p className="mt-2 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{stats.resolved}</p>
          </div>
          <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-5 shadow-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Published Circulars
            </span>
            <p className="mt-2 text-3xl font-extrabold text-blue-600 dark:text-blue-400">{stats.noticeCount}</p>
          </div>
        </section>

        {/* SECTION 1: Staff Directory & Provisioning */}
        <section>
          <StaffDirectory refreshKey={staffRefreshKey} />
        </section>

        {/* SECTION 2: Campus Notice Management */}
        <section className="space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-500">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Campus Notices & Attachments</h2>
              <p className="text-xs text-muted-foreground">
                Publish academic circulars with optional PDF documents or banner graphics
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h3 className="text-base font-bold mb-1 flex items-center gap-2">
                <PlusCircle className="h-4 w-4 text-primary" />
                Publish New Notice
              </h3>
              <p className="text-xs text-muted-foreground mb-4">Post circulars with documents directly to the public portal.</p>

              <form onSubmit={handlePublishNotice} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    Notice Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={noticeForm.title}
                    onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                    placeholder="e.g., End-Semester Exam Timetable 2026"
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none focus:ring-1 focus:ring-primary transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    Category *
                  </label>
                  <select
                    value={noticeForm.category}
                    onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none focus:ring-1 focus:ring-primary transition-all"
                  >
                    <option value="Academics">Academics</option>
                    <option value="Examinations">Examinations</option>
                    <option value="Events">Events & Workshops</option>
                    <option value="Placement">Placements & Careers</option>
                    <option value="Administrative">Administrative</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    Details / Body *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={noticeForm.description}
                    onChange={(e) => setNoticeForm({ ...noticeForm, description: e.target.value })}
                    placeholder="Provide complete circular details, room numbers, or instructions..."
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none focus:ring-1 focus:ring-primary transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    Attach PDF or Banner (Optional)
                  </label>

                  {selectedFile ? (
                    <div className="flex items-center justify-between p-2.5 rounded-xl border border-primary/30 bg-primary/5 text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <Paperclip className="h-4 w-4 text-primary shrink-0" />
                        <span className="truncate font-medium">{selectedFile.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        className="p-1 hover:bg-primary/10 rounded-lg text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center p-4 border border-dashed border-border rounded-xl bg-muted/20 hover:bg-muted/40 cursor-pointer transition-colors">
                      <Paperclip className="h-5 w-5 text-muted-foreground mb-1" />
                      <span className="text-xs text-muted-foreground">Click to upload PDF circular or image banner</span>
                      <input
                        type="file"
                        accept="application/pdf,image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
                        }}
                      />
                    </label>
                  )}
                </div>

                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-border bg-muted/20 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noticeForm.isImportant}
                    onChange={(e) => setNoticeForm({ ...noticeForm, isImportant: e.target.checked })}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <div className="text-xs">
                    <span className="font-semibold block text-foreground">Mark as Priority Advisory</span>
                    <span className="text-muted-foreground">Highlights notice with high-priority alert badges.</span>
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={isPublishingNotice}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition disabled:opacity-50"
                >
                  {isPublishingNotice ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Broadcasting Notice...</span>
                    </>
                  ) : (
                    <>
                      <PlusCircle className="h-4 w-4" />
                      <span>Publish Notice</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Active Feed */}
            <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold mb-1">Active Notices Feed ({safeNotices.length})</h3>
                <p className="text-xs text-muted-foreground mb-4">
                  View and delete existing circulars broadcast to the student body.
                </p>

                {noticesLoading ? (
                  <div className="py-12 text-center text-sm text-muted-foreground">
                    <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2" />
                    Loading notices...
                  </div>
                ) : safeNotices.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
                    No notices currently active.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {safeNotices.map((notice) => (
                      <div
                        key={notice.id}
                        className={`rounded-xl border p-4 flex items-start justify-between gap-4 transition-all ${
                          notice.isImportant ? "border-amber-500/30 bg-amber-500/[0.02]" : "border-border bg-background"
                        }`}
                      >
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {notice.isImportant && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                                <AlertTriangle className="h-3 w-3" />
                                Priority
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                              <Tag className="h-3 w-3" />
                              {notice.category}
                            </span>
                            <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(notice.date).toLocaleDateString(undefined, {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                          </div>

                          <h4 className="text-sm font-bold text-foreground truncate">{notice.title}</h4>
                          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                            {notice.description}
                          </p>

                          {notice.fileUrl && (
                            <div className="pt-1">
                              <a
                                href={notice.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-primary/20 bg-primary/5 text-xs text-primary hover:bg-primary/10 transition-colors"
                              >
                                {notice.fileType?.includes("pdf") ? (
                                  <FileText className="h-3.5 w-3.5 text-rose-500" />
                                ) : (
                                  <ImageIcon className="h-3.5 w-3.5 text-blue-500" />
                                )}
                                <span>Attached Document / Banner</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => handleDeleteNotice(notice.id)}
                          disabled={deletingNoticeId === notice.id}
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0 disabled:opacity-50"
                          title="Delete Notice"
                        >
                          {deletingNoticeId === notice.id ? (
                            <Loader2 className="h-4 w-4 animate-spin text-destructive" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Live Facility Status Controls */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary">
                <Sliders className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold">Campus Status Bar Feeds</h2>
                <p className="text-xs text-muted-foreground">Directly updates the real-time ticker displayed across the website</p>
              </div>
            </div>
          </div>

          {facilitiesLoading ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2" />
              Loading facility configs...
            </div>
          ) : safeFacilityStatuses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              No campus facility records found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {safeFacilityStatuses.map((facility) => (
                <div
                  key={facility.id || facility.facilityId}
                  className="rounded-xl border border-border bg-background p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-foreground">{facility.facilityName}</span>
                    <span className="text-xs text-muted-foreground uppercase font-mono">{facility.facilityId}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={facility.currentDetail || ""}
                      onChange={(e) => handleFacilityInputChange(facility.facilityId, "currentDetail", e.target.value)}
                      className="sm:col-span-2 rounded-lg border border-border bg-muted/30 px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-indigo-600"
                      placeholder="Current operational update..."
                    />

                    <select
                      value={facility.status || "Operational"}
                      onChange={(e) => handleFacilityInputChange(facility.facilityId, "status", e.target.value)}
                      className="rounded-lg border border-border bg-muted/30 px-2 py-1.5 text-xs outline-none focus:ring-1 focus:ring-indigo-600"
                    >
                      <option value="Operational">Operational</option>
                      <option value="Active">Active</option>
                      <option value="Serving">Serving</option>
                      <option value="Full Capacity">Full Capacity</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={() => handleFacilityUpdate(facility.facilityId)}
                      disabled={savingFacilityId === facility.facilityId}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingFacilityId === facility.facilityId ? "Syncing..." : "Update Live Feed"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 4: Inquiry Records Section */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            Incoming Inquiries & Tickets
          </h2>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search sender, email, subject, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-600 transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-600"
                >
                  <option value="ALL">All Departments</option>
                  <option value="CSE">CSE</option>
                  <option value="AIML">AIML</option>
                  <option value="ECE">ECE</option>
                  <option value="EE">EE</option>
                  <option value="MECH">MECH</option>
                  <option value="Civil">Civil</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as "ALL" | "PENDING" | "RESOLVED")}
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-600"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending Only</option>
                <option value="RESOLVED">Resolved Only</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {loadingInquiries ? (
              <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
                <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
                Loading inquiries...
              </div>
            ) : filteredInquiries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
                No inquiries match your criteria.
              </div>
            ) : (
              filteredInquiries.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm transition-all hover:border-indigo-500/40 flex flex-col md:flex-row md:items-start justify-between gap-6"
                >
                  <div className="space-y-3 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {item.status === "RESOLVED" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {item.status}
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs font-medium bg-muted px-2.5 py-0.5 rounded-full text-muted-foreground">
                        <Building2 className="h-3 w-3" />
                        {item.department}
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(item.createdAt).toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-foreground">{item.subject}</h3>
                      <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap leading-relaxed">
                        {item.message}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground pt-1">
                      <span className="font-semibold text-foreground">{item.fullName}</span>
                      <a
                        href={`mailto:${item.email}`}
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {item.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-start">
                    <button
                      onClick={() => toggleInquiryStatus(item.id, item.status)}
                      disabled={updatingId === item.id}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        item.status === "PENDING"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                          : "bg-muted text-muted-foreground border-border hover:bg-muted/80"
                      }`}
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      {item.status === "PENDING" ? "Mark Resolved" : "Mark Pending"}
                    </button>

                    <button
                      onClick={() => deleteInquiry(item.id)}
                      className="p-2 rounded-xl border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title="Delete record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* Create Staff Modal */}
      <CreateStaffModal
        isOpen={isStaffModalOpen}
        onClose={() => setIsStaffModalOpen(false)}
        onStaffCreated={() => {
          setStaffRefreshKey((k) => k + 1);
        }}
      />
    </div>
  );
}