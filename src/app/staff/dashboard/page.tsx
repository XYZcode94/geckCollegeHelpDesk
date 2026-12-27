"use client";

import { useConfirm } from "@/components/ui/ConfirmDialog";
import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  BellRing,
  PlusCircle,
  Paperclip,
  X,
  Loader2,
  Calendar,
  Tag,
  AlertTriangle,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  Trash2,
  Sliders,
  Save,
  Mail,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  CheckCheck,
  RefreshCw,
  LogOut,
  UserCheck,
} from "lucide-react";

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

interface StaffSession {
  id: string;
  fullName: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  role: string;
}


export default function StaffDashboardPage() {
  const confirm = useConfirm();
  const router = useRouter();
  const [staff, setStaff] = useState<StaffSession | null>(null);

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | "PENDING" | "RESOLVED">("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [facilityStatuses, setFacilityStatuses] = useState<FacilityStatus[]>([]);
  const [facilitiesLoading, setFacilitiesLoading] = useState(true);
  const [savingFacilityId, setSavingFacilityId] = useState<string | null>(null);

  const [notices, setNotices] = useState<Notice[]>([]);
  const [noticesLoading, setNoticesLoading] = useState(true);
  const [isPublishingNotice, setIsPublishingNotice] = useState(false);
  const [deletingNoticeId, setDeletingNoticeId] = useState<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [noticeForm, setNoticeForm] = useState({
    title: "",
    description: "",
    category: "Academics",
    isImportant: false,
  });

  useEffect(() => {
    const cached = localStorage.getItem("staff_session");
    if (cached) {
      try {
        setStaff(JSON.parse(cached));
      } catch {
        // Handled silently
      }
    }
  }, []);

  const fetchInquiries = async () => {
    setLoadingInquiries(true);
    try {
      const res = await fetch("/api/contact");
      const data = await res.json();
      if (Array.isArray(data)) setInquiries(data);
      else if (data?.success && Array.isArray(data.data)) setInquiries(data.data);
      else setInquiries([]);
    } catch {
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
      if (Array.isArray(data)) setFacilityStatuses(data);
      else if (data?.success && Array.isArray(data.data)) setFacilityStatuses(data.data);
      else setFacilityStatuses([]);
    } catch {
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
      if (Array.isArray(data)) setNotices(data);
      else if (data?.success && Array.isArray(data.data)) setNotices(data.data);
      else setNotices([]);
    } catch {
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
  };

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeForm.title || !noticeForm.description) return;

    setIsPublishingNotice(true);
    try {
      let fileUrl = null;
      let fileType = null;

      if (selectedFile) {
        const fileData = new FormData();
        fileData.append("file", selectedFile);
        const uploadRes = await fetch("/api/upload", { method: "POST", body: fileData });
        const uploadJson = await uploadRes.json();
        if (uploadRes.ok && uploadJson.success) {
          fileUrl = uploadJson.fileUrl;
          fileType = uploadJson.fileType;
        }
      }

      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...noticeForm, fileUrl, fileType }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setNotices((prev) => [data.data, ...prev]);
        setNoticeForm({
          title: "",
          description: "",
          category: "Academics",
          isImportant: false,
        });
        setSelectedFile(null);
      }
    } finally {
      setIsPublishingNotice(false);
    }
  };

  const handleDeleteNotice = async (id: string) => {
    const ok = await confirm({
      title: "Remove notice?",
      description: "Are you sure you want to remove this notice?",
      confirmLabel: "Remove",
      variant: "danger",
    });
    if (!ok) return;
    setDeletingNoticeId(id);
    try {
      const res = await fetch(`/api/notices/${id}`, { method: "DELETE" });
      if (res.ok) setNotices((prev) => prev.filter((n) => n.id !== id));
    } finally {
      setDeletingNoticeId(null);
    }
  };

  const handleFacilityUpdate = async (facilityId: string) => {
    const target = facilityStatuses.find((f) => f.facilityId === facilityId);
    if (!target) return;

    setSavingFacilityId(facilityId);
    try {
      await fetch("/api/status", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facilityId,
          currentDetail: target.currentDetail,
          status: target.status,
        }),
      });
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
          prev.map((i) => (i.id === id ? { ...i, status: newStatus } : i))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Logout request failed:", err);
    } finally {
      localStorage.removeItem("staff_session");
      localStorage.removeItem("token");
      sessionStorage.clear();
      window.location.replace("/staff/login");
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

  return (
    <div className="w-full min-h-screen bg-background text-foreground pb-16 sm:pb-24 p-3 sm:p-6 lg:p-8">
      {/* Header with Staff Information */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-xs mb-6 sm:mb-8">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <Briefcase className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">Staff Operations Desk</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                  <UserCheck className="h-3 w-3 shrink-0" />
                  {staff?.designation || "Faculty & Operations"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 font-medium break-words">
                {staff?.fullName ? `${staff.fullName} (${staff.employeeId})` : "Authorized College Staff"} • {staff?.department || "Department Operations"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={refreshAll}
              disabled={loadingInquiries || facilitiesLoading || noticesLoading}
              className="flex-1 sm:flex-initial min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/60 px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  loadingInquiries || facilitiesLoading || noticesLoading ? "animate-spin" : ""
                }`}
              />
              <span>Refresh Feeds</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 sm:flex-initial min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-destructive hover:bg-destructive/10 hover:border-destructive/30 transition-colors cursor-pointer shadow-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-8 sm:space-y-10">
        {/* Notice Publishing & Active Feed */}
        <section className="space-y-5 sm:space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Circular Broadcast & Notices</h2>
              <p className="text-xs text-muted-foreground">Post academic advisories, exam instructions, and event notices</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Publish Form */}
            <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs">
              <h3 className="text-sm font-bold mb-1 flex items-center gap-2 text-foreground">
                <PlusCircle className="h-4 w-4 text-primary" />
                Draft Campus Notice
              </h3>
              <p className="text-xs text-muted-foreground mb-4">Visible immediately on the public student portal.</p>

              <form onSubmit={handlePublishNotice} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={noticeForm.title}
                    onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                    placeholder="e.g., Lab Exam Schedule Batch A"
                    className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Category *</label>
                  <select
                    value={noticeForm.category}
                    onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                    className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none cursor-pointer"
                  >
                    <option value="Academics">Academics</option>
                    <option value="Examinations">Examinations</option>
                    <option value="Events">Events & Workshops</option>
                    <option value="Placement">Placements & Careers</option>
                    <option value="Administrative">Administrative</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Notice Content *</label>
                  <textarea
                    rows={4}
                    required
                    value={noticeForm.description}
                    onChange={(e) => setNoticeForm({ ...noticeForm, description: e.target.value })}
                    placeholder="Details, venue, requirements..."
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Attachment (PDF or Image)</label>
                  {selectedFile ? (
                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-primary/30 bg-primary/5 text-xs text-foreground">
                      <span className="truncate">{selectedFile.name}</span>
                      <button type="button" onClick={() => setSelectedFile(null)} className="h-8 w-8 flex items-center justify-center rounded-lg cursor-pointer shrink-0">
                        <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center min-h-16 p-3 border border-dashed border-border rounded-xl bg-muted/20 hover:bg-muted/40 cursor-pointer">
                      <Paperclip className="h-4 w-4 text-muted-foreground mb-1" />
                      <span className="text-[11px] text-muted-foreground">Select PDF circular or image</span>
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

                <label className="flex items-center gap-2.5 min-h-11 p-2.5 rounded-xl border border-border bg-muted/20 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noticeForm.isImportant}
                    onChange={(e) => setNoticeForm({ ...noticeForm, isImportant: e.target.checked })}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary shrink-0"
                  />
                  <span className="text-xs font-medium text-foreground">Mark as High Priority Alert</span>
                </label>

                <button
                  type="submit"
                  disabled={isPublishingNotice}
                  className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:opacity-90 disabled:opacity-50 cursor-pointer shadow-xs transition-opacity"
                >
                  {isPublishingNotice ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
                  <span>Broadcast Notice</span>
                </button>
              </form>
            </div>

            {/* Active Feed */}
            <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs">
              <h3 className="text-sm font-bold mb-1 text-foreground">Active Notices ({safeNotices.length})</h3>
              <p className="text-xs text-muted-foreground mb-4">View or remove active announcements.</p>

              {noticesLoading ? (
                <div className="py-12 text-center text-xs text-muted-foreground">
                  <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
                  Loading announcements...
                </div>
              ) : safeNotices.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
                  No active notices published yet.
                </div>
              ) : (
                <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                  {safeNotices.map((notice) => (
                    <div
                      key={notice.id}
                      className="rounded-xl border border-border bg-background p-4 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {notice.isImportant && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                              <AlertTriangle className="h-3 w-3" /> Priority
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                            <Tag className="h-3 w-3" /> {notice.category}
                          </span>
                          <span
                            className="text-[10px] text-muted-foreground flex items-center gap-1"
                            suppressHydrationWarning
                          >
                            <Calendar className="h-3 w-3" />
                            {new Date(notice.date).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-foreground truncate">{notice.title}</h4>
                        <p className="text-xs text-muted-foreground line-clamp-2">{notice.description}</p>
                        {notice.fileUrl && (
                          <div className="pt-1">
                            <a
                              href={notice.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                            >
                              {notice.fileType?.includes("pdf") ? <FileText className="h-3.5 w-3.5" /> : <ImageIcon className="h-3.5 w-3.5" />}
                              <span>View Attachment</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteNotice(notice.id)}
                        disabled={deletingNoticeId === notice.id}
                        aria-label="Delete notice"
                        className="h-10 w-10 sm:h-8 sm:w-8 flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer shrink-0"
                      >
                        {deletingNoticeId === notice.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Live Facility Status Controls */}
        <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Campus Operations Ticker</h2>
              <p className="text-xs text-muted-foreground">Adjust live availability statuses for library, labs, and workshops</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {safeFacilityStatuses.map((facility) => (
              <div
                key={facility.id || facility.facilityId}
                className="rounded-xl border border-border bg-background p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-foreground">{facility.facilityName}</span>
                  <span className="text-[10px] text-muted-foreground uppercase font-mono">{facility.facilityId}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={facility.currentDetail || ""}
                    onChange={(e) =>
                      setFacilityStatuses((prev) =>
                        prev.map((f) =>
                          f.facilityId === facility.facilityId ? { ...f, currentDetail: e.target.value } : f
                        )
                      )
                    }
                    className="sm:col-span-2 min-h-11 sm:min-h-8 rounded-lg border border-border bg-muted/30 px-3 py-1.5 text-base sm:text-xs text-foreground outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Operational notes..."
                  />

                  <select
                    value={facility.status || "Operational"}
                    onChange={(e) =>
                      setFacilityStatuses((prev) =>
                        prev.map((f) =>
                          f.facilityId === facility.facilityId ? { ...f, status: e.target.value } : f
                        )
                      )
                    }
                    className="min-h-11 sm:min-h-8 rounded-lg border border-border bg-muted/30 px-2 py-1.5 text-base sm:text-xs text-foreground outline-none focus:ring-1 focus:ring-primary cursor-pointer"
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
                    type="button"
                    onClick={() => handleFacilityUpdate(facility.facilityId)}
                    disabled={savingFacilityId === facility.facilityId}
                    className="w-full sm:w-auto min-h-10 sm:min-h-7 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer shadow-xs"
                  >
                    <Save className="h-3 w-3" />
                    <span>{savingFacilityId === facility.facilityId ? "Saving..." : "Update Feed"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Inquiries & Grievances */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Assigned Student Inquiries</h2>
              <p className="text-xs text-muted-foreground">Review and toggle tickets for administrative and academic support</p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 flex flex-col md:flex-row gap-3 md:gap-4 items-stretch md:items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search ticket subject, student, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background pl-9 pr-3 py-1.5 text-base sm:text-xs text-foreground outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as "ALL" | "PENDING" | "RESOLVED")}
                className="flex-1 md:flex-initial min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-1.5 text-base sm:text-xs text-foreground outline-none cursor-pointer"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending Only</option>
                <option value="RESOLVED">Resolved Only</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {filteredInquiries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
                No tickets matching criteria.
              </div>
            ) : (
              filteredInquiries.map((ticket) => (
                <div
                  key={ticket.id}
                  className="rounded-xl border border-border bg-card p-4 flex flex-col md:flex-row md:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          ticket.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                        }`}
                      >
                        {ticket.status === "RESOLVED" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        {ticket.status}
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground">{ticket.department}</span>
                    </div>
                    <h4 className="text-xs font-bold text-foreground break-words">{ticket.subject}</h4>
                    <p className="text-xs text-muted-foreground whitespace-pre-wrap break-words">{ticket.message}</p>
                    <p className="text-[11px] text-muted-foreground pt-1 font-mono break-all">
                      From: <strong className="text-foreground">{ticket.fullName}</strong> ({ticket.email})
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleInquiryStatus(ticket.id, ticket.status)}
                    disabled={updatingId === ticket.id}
                    className="w-full md:w-auto min-h-11 sm:min-h-8 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-border bg-background hover:bg-muted text-foreground cursor-pointer transition shrink-0"
                  >
                    <CheckCheck className="h-3.5 w-3.5 text-primary" />
                    <span>{ticket.status === "PENDING" ? "Mark Resolved" : "Re-open Ticket"}</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}