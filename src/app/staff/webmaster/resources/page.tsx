"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  FileText,
  ExternalLink,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  Upload,
  Phone,
  Mail,
  User,
  X,
  AlertCircle,
  Layers,
  Table as TableIcon,
  ListPlus,
  Building,
} from "lucide-react";

interface AttachmentItem {
  name: string;
  url: string;
  size?: string;
  type?: string;
}

interface DataMatrixState {
  heading: string;
  columns: string[];
  rows: string[][];
}

interface ContactPersonState {
  name: string;
  role: string;
  email: string;
  phone: string;
  office: string;
}

interface StudentResourceItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  summary?: string | null;
  badge?: string | null;
  importantNotice?: string | null;
  guideline?: string | null;
  externalUrl?: string | null;
  actionText?: string | null;
  keyFeatures?: string[] | null;
  features?: string[] | null;
  tables?: DataMatrixState | null;
  dataMatrix?: DataMatrixState | null;
  downloads?: AttachmentItem[] | null;
  attachments?: AttachmentItem[] | null;
  contactPerson?: ContactPersonState | null;
  inchargeName?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  isActive: boolean;
  updatedAt: string;
}

const RESOURCE_CATEGORIES = [
  "Academic Calendar",
  "Syllabus & Curriculum",
  "Timetable",
  "Exam Schedule",
  "Counseling Services",
  "Library Services",
  "Career Services",
  "Alumni Network",
  "Sports Facilities",
  "Academic Support",
  "Examinations",
  "Announcements",
];

export default function StudentResourcesManager() {
  const confirm = useConfirm();
  const [resources, setResources] = useState<StudentResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modal and Tab State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"general" | "table" | "downloads">("general");
  const [editingResource, setEditingResource] = useState<StudentResourceItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    category: RESOURCE_CATEGORIES[0],
    badge: "Official Desk",
    guideline: "",
    description: "",
    summary: "",
    actionText: "Access Resource",
    externalUrl: "",
    inchargeName: "",
    inchargeRole: "Desk Coordinator",
    inchargeOffice: "Main Administrative Building",
    contactEmail: "",
    contactPhone: "",
    isActive: true,
  });

  // Dynamic Array & Matrix States
  const [featuresList, setFeaturesList] = useState<string[]>([]);
  const [newFeatureText, setNewFeatureText] = useState("");

  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [matrixHeading, setMatrixHeading] = useState("");
  const [matrixColumns, setMatrixColumns] = useState<string[]>(["Column 1", "Column 2"]);
  const [matrixRows, setMatrixRows] = useState<string[][]>([["", ""]]);

  const fetchResources = async () => {
    setLoading(true);
    setActionError(null);
    try {
      const res = await fetch("/api/staff/webmaster/resources");
      if (res.status === 401 || res.status === 403) {
        window.location.href = "/staff/login?from=/staff/webmaster/resources";
        return;
      }
      const data = await res.json();
      if (data.success && Array.isArray(data.resources)) {
        setResources(data.resources);
      } else {
        setResources([]);
      }
    } catch {
      setActionError("Failed to fetch student resources from the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const openCreateModal = () => {
    setEditingResource(null);
    setActiveTab("general");
    setFormData({
      title: "",
      slug: "",
      category: RESOURCE_CATEGORIES[0],
      badge: "Official Desk",
      guideline: "",
      description: "",
      summary: "",
      actionText: "Access Resource",
      externalUrl: "",
      inchargeName: "Desk Coordinator",
      inchargeRole: "Desk Officer",
      inchargeOffice: "Administrative Block",
      contactEmail: "helpdesk@geckishanganj.ac.in",
      contactPhone: "+91 1800-001-9911",
      isActive: true,
    });
    setFeaturesList([]);
    setAttachments([]);
    setMatrixHeading("");
    setMatrixColumns(["Column 1", "Column 2"]);
    setMatrixRows([["", ""]]);
    setIsModalOpen(true);
  };

  const openEditModal = (item: StudentResourceItem) => {
    setEditingResource(item);
    setActiveTab("general");

    const contact = item.contactPerson || {
      name: item.inchargeName || "",
      role: "Desk Officer",
      office: "Administrative Block",
      email: item.contactEmail || "",
      phone: item.contactPhone || "",
    };

    setFormData({
      title: item.title,
      slug: item.slug,
      category: item.category,
      badge: item.badge || "Official Desk",
      guideline: item.importantNotice || item.guideline || "",
      description: item.description || "",
      summary: item.summary || item.description || "",
      actionText: item.actionText || "Access Resource",
      externalUrl: item.externalUrl || "",
      inchargeName: contact.name || "",
      inchargeRole: contact.role || "Desk Officer",
      inchargeOffice: contact.office || "Administrative Block",
      contactEmail: contact.email || "",
      contactPhone: contact.phone || "",
      isActive: item.isActive,
    });

    const parsedFeatures = Array.isArray(item.keyFeatures)
      ? item.keyFeatures
      : Array.isArray(item.features)
      ? item.features
      : [];
    setFeaturesList(parsedFeatures);

    const parsedAttachments = Array.isArray(item.downloads)
      ? item.downloads
      : Array.isArray(item.attachments)
      ? item.attachments
      : [];
    setAttachments(parsedAttachments);

    const tableObj = item.tables || item.dataMatrix;
    if (tableObj && typeof tableObj === "object" && !Array.isArray(tableObj)) {
      setMatrixHeading(tableObj.heading || "");
      setMatrixColumns(
        Array.isArray(tableObj.columns) && tableObj.columns.length > 0
          ? tableObj.columns
          : ["Column 1", "Column 2"]
      );
      setMatrixRows(
        Array.isArray(tableObj.rows) && tableObj.rows.length > 0
          ? tableObj.rows
          : [["", ""]]
      );
    } else {
      setMatrixHeading("");
      setMatrixColumns(["Column 1", "Column 2"]);
      setMatrixRows([["", ""]]);
    }

    setIsModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setFormData((prev) => ({
      ...prev,
      title: val,
      slug: !editingResource
        ? val
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
        : prev.slug,
    }));
  };

  // Matrix Manipulation Handlers
  const addMatrixColumn = () => {
    setMatrixColumns((prev) => [...prev, `Column ${prev.length + 1}`]);
    setMatrixRows((prev) => prev.map((row) => [...row, ""]));
  };

  const removeMatrixColumn = (idx: number) => {
    if (matrixColumns.length <= 1) return;
    setMatrixColumns((prev) => prev.filter((_, i) => i !== idx));
    setMatrixRows((prev) => prev.map((row) => row.filter((_, i) => i !== idx)));
  };

  const addMatrixRow = () => {
    setMatrixRows((prev) => [...prev, new Array(matrixColumns.length).fill("")]);
  };

  const removeMatrixRow = (idx: number) => {
    if (matrixRows.length <= 1) return;
    setMatrixRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateMatrixCell = (rIdx: number, cIdx: number, val: string) => {
    setMatrixRows((prev) => {
      const next = [...prev];
      next[rIdx] = [...next[rIdx]];
      next[rIdx][cIdx] = val;
      return next;
    });
  };

  // File Upload Handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    setActionError(null);
    try {
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("folder", "student-resources");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: uploadData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "File upload failed.");
      }

      const fileUrl = data.url || data.fileUrl;
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      const ext = file.name.split(".").pop()?.toUpperCase() || "PDF";

      setAttachments((prev) => [
        ...prev,
        {
          name: file.name,
          url: fileUrl,
          size: `${sizeMb} MB`,
          type: ext,
        },
      ]);
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingFile(false);
    }
  };

  const removeAttachment = (idx: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== idx));
  };

  const addFeature = () => {
    if (!newFeatureText.trim()) return;
    setFeaturesList((prev) => [...prev, newFeatureText.trim()]);
    setNewFeatureText("");
  };

  const removeFeature = (idx: number) => {
    setFeaturesList((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setActionError(null);

    try {
      const filteredRows = matrixRows.filter((r) => r.some((c) => c.trim().length > 0));
      const hasMatrix = matrixHeading.trim().length > 0 || filteredRows.length > 0;

      const tablesPayload = hasMatrix
        ? {
            heading: matrixHeading.trim() || "Information Matrix",
            columns: matrixColumns,
            rows: filteredRows.length > 0 ? filteredRows : [new Array(matrixColumns.length).fill("")],
          }
        : null;

      const payload = {
        title: formData.title.trim(),
        slug: formData.slug.trim().toLowerCase(),
        category: formData.category,
        badge: formData.badge.trim() || "Official Desk",
        description: formData.description.trim(),
        summary: (formData.summary || formData.description).trim(),
        importantNotice: formData.guideline.trim() || null,
        keyFeatures: featuresList,
        tables: tablesPayload,
        downloads: attachments,
        externalUrl: formData.externalUrl.trim() || null,
        actionText: formData.actionText.trim() || "Access Resource",
        contactPerson: {
          name: formData.inchargeName.trim() || "Administrative In-Charge",
          role: formData.inchargeRole.trim() || "Desk Officer",
          office: formData.inchargeOffice.trim() || "Administrative Block",
          email: formData.contactEmail.trim().toLowerCase() || "helpdesk@geckishanganj.ac.in",
          phone: formData.contactPhone.trim() || "+91 1800-001-9911",
        },
        isActive: formData.isActive,
      };

      const url = editingResource
        ? `/api/staff/webmaster/resources?id=${editingResource.id}`
        : "/api/staff/webmaster/resources";

      const method = editingResource ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();
      if (!res.ok || !resData.success) {
        throw new Error(resData.message || "Failed to save resource record.");
      }

      setIsModalOpen(false);
      fetchResources();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error saving student resource.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (item: StudentResourceItem) => {
    try {
      const res = await fetch(`/api/staff/webmaster/resources?id=${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      if (res.ok) {
        setResources((prev) =>
          prev.map((r) => (r.id === item.id ? { ...r, isActive: !item.isActive } : r))
        );
      }
    } catch {
      setActionError("Failed to update resource active state.");
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const ok = await confirm({
      title: "Delete resource?",
      description: `Are you sure you want to delete "${title}"?`,
      confirmLabel: "Delete Resource",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/staff/webmaster/resources?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setResources((prev) => prev.filter((r) => r.id !== id));
      } else {
        const data = await res.json();
        throw new Error(data.message || "Delete operation failed.");
      }
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error deleting record.");
    }
  };

  const filtered = useMemo(() => {
    return resources.filter((item) => {
      const q = search.toLowerCase();
      const incharge = item.contactPerson?.name || item.inchargeName || "";
      const matchesSearch =
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        incharge.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q));

      const matchesCategory = categoryFilter === "ALL" || item.category === categoryFilter;
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && item.isActive) ||
        (statusFilter === "INACTIVE" && !item.isActive);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [resources, search, categoryFilter, statusFilter]);

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-primary font-semibold text-xs mb-1">
            <BookOpen className="h-4 w-4 shrink-0" />
            <span className="truncate">Student Life & Academic Facilities</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground truncate">
            Student Resources CMS
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5 max-w-2xl">
            Manage academic portals, dynamic schedule tables, guidelines, and multi-file kits.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 shadow-xs cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Add New Resource</span>
        </button>
      </div>

      {actionError && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-medium break-words">{actionError}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-card border border-border p-3 rounded-2xl shadow-xs">
        <div className="relative flex-1 min-w-0 sm:min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <input
            type="text"
            placeholder="Search resource titles, contacts, slugs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-11 sm:min-h-0 pl-9 pr-3 py-2 sm:py-1.5 border border-input rounded-xl bg-background text-base sm:text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 self-stretch md:self-auto shrink-0">
          <Filter className="h-3.5 w-3.5 text-muted-foreground hidden sm:block shrink-0" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 py-2 sm:py-1.5 px-2.5 text-base sm:text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer"
          >
            <option value="ALL">All Categories</option>
            {RESOURCE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 py-2 sm:py-1.5 px-2.5 text-base sm:text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer"
          >
            <option value="ALL">All Visibility</option>
            <option value="ACTIVE">Published</option>
            <option value="INACTIVE">Draft</option>
          </select>

          <button
            onClick={fetchResources}
            disabled={loading}
            aria-label="Refresh resources"
            className="h-11 w-11 sm:h-auto sm:w-auto sm:p-2 inline-flex items-center justify-center rounded-xl border border-border hover:bg-muted text-muted-foreground transition cursor-pointer disabled:opacity-50 shrink-0"
            title="Refresh list"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Main List / Table */}
      <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span>Synchronizing resource directory...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground space-y-3">
            <Layers className="h-8 w-8 mx-auto text-muted-foreground/60" />
            <p>No student resources found. Click &quot;Add New Resource&quot; to publish an entry.</p>
          </div>
        ) : (
          <>
            {/* Mobile Resource Cards */}
            <div className="md:hidden divide-y divide-border">
              {filtered.map((item) => {
                const docCount = Array.isArray(item.downloads)
                  ? item.downloads.length
                  : Array.isArray(item.attachments)
                  ? item.attachments.length
                  : 0;
                const hasTable = Boolean(
                  item.tables?.columns?.length || item.dataMatrix?.columns?.length
                );
                const contact = item.contactPerson || {
                  name: item.inchargeName,
                  email: item.contactEmail,
                  phone: item.contactPhone,
                };
                return (
                  <div key={item.id} className="p-4 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-foreground break-words">{item.title}</div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary font-medium text-[10px]">
                            {item.category}
                          </span>
                          <code className="text-[10px] text-muted-foreground font-mono break-all">
                            /{item.slug}
                          </code>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStatus(item)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold cursor-pointer border transition shrink-0 ${
                          item.isActive
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                            : "bg-muted text-muted-foreground border-border"
                        }`}
                      >
                        {item.isActive ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Published</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3" />
                            <span>Draft</span>
                          </>
                        )}
                      </button>
                    </div>
                    {item.description && (
                      <p className="text-[11px] text-muted-foreground line-clamp-2 break-words">
                        {item.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1 font-medium text-foreground">
                        <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>{docCount} Document{docCount !== 1 ? "s" : ""}</span>
                      </span>
                      {hasTable && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-muted text-muted-foreground text-[10px] font-mono">
                          <TableIcon className="h-3 w-3" /> Matrix
                        </span>
                      )}
                      {contact.name && <span>· Lead: {contact.name}</span>}
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="h-10 px-3 rounded-xl border border-border text-foreground hover:bg-muted transition inline-flex items-center gap-1.5 font-semibold cursor-pointer"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id, item.title)}
                        aria-label="Delete Resource"
                        className="h-10 w-10 inline-flex items-center justify-center rounded-xl border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/20 text-muted-foreground font-semibold">
                  <th className="py-3 px-4 w-[35%]">Resource & Category</th>
                  <th className="py-3 px-3 w-[25%]">Documents & Data</th>
                  <th className="py-3 px-3 w-[20%]">In-Charge Contact</th>
                  <th className="py-3 px-3 w-[10%]">Live Status</th>
                  <th className="py-3 px-4 text-right w-[10%]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((item) => {
                  const docCount = Array.isArray(item.downloads)
                    ? item.downloads.length
                    : Array.isArray(item.attachments)
                    ? item.attachments.length
                    : 0;

                  const hasTable = Boolean(
                    item.tables?.columns?.length ||
                    item.dataMatrix?.columns?.length
                  );

                  const contact = item.contactPerson || {
                    name: item.inchargeName,
                    email: item.contactEmail,
                    phone: item.contactPhone,
                  };

                  return (
                    <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3.5 px-4 min-w-0">
                        <div className="font-bold text-foreground truncate">{item.title}</div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary font-medium text-[10px]">
                            {item.category}
                          </span>
                          <code className="text-[10px] text-muted-foreground font-mono truncate">
                            /{item.slug}
                          </code>
                        </div>
                        {item.description && (
                          <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2 break-words">
                            {item.description}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-3 min-w-0">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground">
                              <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
                              <span>{docCount} Document{docCount !== 1 ? "s" : ""}</span>
                            </span>
                            {hasTable && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-muted text-muted-foreground text-[10px] font-mono">
                                <TableIcon className="h-3 w-3" /> Matrix
                              </span>
                            )}
                          </div>
                          {item.externalUrl && (
                            <a
                              href={item.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground text-[10px] truncate max-w-[180px] block"
                            >
                              <ExternalLink className="h-3 w-3 shrink-0" />
                              <span className="truncate">{item.externalUrl}</span>
                            </a>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 min-w-0">
                        {contact.name ? (
                          <div className="space-y-0.5">
                            <div className="font-medium text-foreground flex items-center gap-1 truncate">
                              <User className="h-3 w-3 text-muted-foreground shrink-0" />
                              <span className="truncate">{contact.name}</span>
                            </div>
                            {contact.email && (
                              <div className="text-[10px] text-muted-foreground flex items-center gap-1 truncate">
                                <Mail className="h-2.5 w-2.5 shrink-0" />
                                <span className="truncate">{contact.email}</span>
                              </div>
                            )}
                            {contact.phone && (
                              <div className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono truncate">
                                <Phone className="h-2.5 w-2.5 shrink-0" />
                                <span className="truncate">{contact.phone}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-[10px]">Unassigned</span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleStatus(item)}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer border transition ${
                            item.isActive
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                              : "bg-muted text-muted-foreground border-border hover:bg-muted/80"
                          }`}
                        >
                          {item.isActive ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Published</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3 w-3" />
                              <span>Draft</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                            title="Edit Resource"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id, item.title)}
                            className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                            title="Delete Resource"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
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

      {/* Editor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4">
          <div className="relative w-full max-w-2xl rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-2xl space-y-4 text-foreground max-h-[92dvh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-border/80 pb-3 shrink-0">
              <h2 className="text-base font-bold truncate pr-2">
                {editingResource ? "Update Resource Details" : "Create New Resource"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="h-10 w-10 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex overflow-x-auto max-w-full items-center gap-1 border-b border-border pb-2 shrink-0 no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveTab("general")}
                className={`min-h-10 sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition shrink-0 ${
                  activeTab === "general"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                1. General & Lead Info
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("downloads")}
                className={`min-h-10 sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition shrink-0 ${
                  activeTab === "downloads"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                2. Documents ({attachments.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("table")}
                className={`min-h-10 sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition shrink-0 ${
                  activeTab === "table"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                3. Data Table Matrix
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs overflow-y-auto overscroll-contain pr-1 flex-1">
              {/* TAB 1: General Info */}
              {activeTab === "general" && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-foreground">Title *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Syllabus & Curriculum"
                        value={formData.title}
                        onChange={(e) => handleTitleChange(e.target.value)}
                        className="w-full h-9 px-3 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-foreground">Slug *</label>
                      <input
                        type="text"
                        required
                        value={formData.slug}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            slug: e.target.value.toLowerCase().replace(/\s+/g, "-"),
                          })
                        }
                        className="w-full h-9 px-3 rounded-xl border border-input bg-background font-mono text-xs outline-none focus:border-primary shadow-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-foreground">Category *</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full h-9 px-3 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs cursor-pointer"
                      >
                        {RESOURCE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-foreground">Header Badge</label>
                      <input
                        type="text"
                        placeholder="e.g., AICTE Aligned, Open 24/7"
                        value={formData.badge}
                        onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                        className="w-full h-9 px-3 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-foreground">Action Button Label</label>
                      <input
                        type="text"
                        placeholder="e.g., Access Resource, Browse Syllabi"
                        value={formData.actionText}
                        onChange={(e) => setFormData({ ...formData, actionText: e.target.value })}
                        className="w-full h-9 px-3 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-foreground">Official Alert / Guideline</label>
                    <input
                      type="text"
                      placeholder="e.g., All circulars posted on this board constitute legally binding directives."
                      value={formData.guideline}
                      onChange={(e) => setFormData({ ...formData, guideline: e.target.value })}
                      className="w-full h-9 px-3 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-foreground">Card Description *</label>
                    <input
                      type="text"
                      required
                      placeholder="Short summary for directory cards..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full h-9 px-3 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-foreground">Overview & Full Operational Summary</label>
                    <textarea
                      rows={3}
                      placeholder="Comprehensive details rendered inside the dedicated page..."
                      value={formData.summary}
                      onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs resize-none"
                    />
                  </div>

                  {/* Feature Checklist */}
                  <div className="space-y-2 border-t border-border pt-3">
                    <label className="font-semibold text-foreground block">Key Facilities & Features</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add a key highlight bullet..."
                        value={newFeatureText}
                        onChange={(e) => setNewFeatureText(e.target.value)}
                        className="flex-1 h-8 px-3 rounded-xl border border-input bg-background text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={addFeature}
                        className="px-3 h-8 rounded-xl bg-muted hover:bg-muted/80 text-foreground font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <ListPlus className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                      {featuresList.map((feat, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-muted/30 border border-border text-[11px]">
                          <span className="truncate pr-2">{feat}</span>
                          <button
                            type="button"
                            onClick={() => removeFeature(idx)}
                            className="text-muted-foreground hover:text-destructive cursor-pointer shrink-0"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Lead Information */}
                  <div className="border-t border-border pt-3 space-y-2">
                    <span className="font-semibold text-foreground block">Resource Lead & Coordinator</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Name: Dr. Arvind Ramesh"
                        value={formData.inchargeName}
                        onChange={(e) => setFormData({ ...formData, inchargeName: e.target.value })}
                        className="h-8 px-2.5 rounded-xl border border-input bg-background text-xs outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Role: Chief Coordinator"
                        value={formData.inchargeRole}
                        onChange={(e) => setFormData({ ...formData, inchargeRole: e.target.value })}
                        className="h-8 px-2.5 rounded-xl border border-input bg-background text-xs outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Office: Room 102, Academic Block"
                        value={formData.inchargeOffice}
                        onChange={(e) => setFormData({ ...formData, inchargeOffice: e.target.value })}
                        className="h-8 px-2.5 rounded-xl border border-input bg-background text-xs outline-none"
                      />
                      <input
                        type="email"
                        placeholder="Email: coordinator@geckishanganj.ac.in"
                        value={formData.contactEmail}
                        onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                        className="h-8 px-2.5 rounded-xl border border-input bg-background text-xs outline-none"
                      />
                      <input
                        type="tel"
                        placeholder="Phone: +91 1800-001-9911"
                        value={formData.contactPhone}
                        onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                        className="h-8 px-2.5 rounded-xl border border-input bg-background text-xs outline-none"
                      />
                      <input
                        type="url"
                        placeholder="External Link (Optional)"
                        value={formData.externalUrl}
                        onChange={(e) => setFormData({ ...formData, externalUrl: e.target.value })}
                        className="h-8 px-2.5 rounded-xl border border-input bg-background text-xs outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Multi-File Downloads */}
              {activeTab === "downloads" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-xl border border-dashed border-border bg-muted/10">
                    <div>
                      <h4 className="font-bold text-foreground">Upload Document Kit</h4>
                      <p className="text-muted-foreground text-[11px]">Upload PDFs, Handouts, Datesheets, or Circulars</p>
                    </div>
                    <label className="h-8 px-3 rounded-xl bg-primary text-primary-foreground font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90">
                      {uploadingFile ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                      <span>{uploadingFile ? "Uploading..." : "Upload File"}</span>
                      <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploadingFile} />
                    </label>
                  </div>

                  <div className="space-y-2">
                    {attachments.map((doc, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-xl border border-border bg-card">
                        <div className="min-w-0 pr-2">
                          <div className="font-semibold text-foreground truncate">{doc.name}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">{doc.type} • {doc.size}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(idx)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    {attachments.length === 0 && (
                      <p className="text-center py-8 text-muted-foreground">No downloadable files attached yet.</p>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: Dynamic Data Matrix Table */}
              {activeTab === "table" && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-foreground">Table Title / Heading</label>
                    <input
                      type="text"
                      placeholder="e.g., Credit Distribution Framework (Total: 160 Credits)"
                      value={matrixHeading}
                      onChange={(e) => setMatrixHeading(e.target.value)}
                      className="w-full h-8 px-3 rounded-xl border border-input bg-background text-xs outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2">
                    <span className="font-bold text-foreground">Matrix Structure</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={addMatrixColumn}
                        className="px-2.5 py-1 rounded-lg border border-border hover:bg-muted text-xs font-semibold cursor-pointer"
                      >
                        + Add Column
                      </button>
                      <button
                        type="button"
                        onClick={addMatrixRow}
                        className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-xs font-semibold cursor-pointer"
                      >
                        + Add Row
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-border rounded-xl">
                    <table className="w-full min-w-[420px] text-xs">
                      <thead>
                        <tr className="bg-muted/40 border-b border-border">
                          {matrixColumns.map((col, cIdx) => (
                            <th key={cIdx} className="p-2 min-w-[120px]">
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={col}
                                  onChange={(e) => {
                                    const next = [...matrixColumns];
                                    next[cIdx] = e.target.value;
                                    setMatrixColumns(next);
                                  }}
                                  className="w-full bg-transparent font-bold border-b border-border/80 outline-none pb-0.5 text-base sm:text-xs text-foreground"
                                />
                                {matrixColumns.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => removeMatrixColumn(cIdx)}
                                    className="p-1 text-muted-foreground hover:text-destructive shrink-0"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </th>
                          ))}
                          <th className="p-2 w-8"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {matrixRows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="p-2">
                                <input
                                  type="text"
                                  value={cell}
                                  onChange={(e) => updateMatrixCell(rIdx, cIdx, e.target.value)}
                                  className="w-full min-h-9 sm:min-h-0 bg-transparent outline-none border border-input rounded-md px-2 py-1 text-base sm:text-xs text-foreground"
                                />
                              </td>
                            ))}
                            <td className="p-2 text-center">
                              {matrixRows.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeMatrixRow(rIdx)}
                                  className="p-1 text-muted-foreground hover:text-destructive"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Publish Checkbox */}
              <label className="flex items-center gap-2.5 min-h-11 sm:min-h-0 p-2.5 rounded-xl border border-border bg-muted/20 cursor-pointer mt-4">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded border-border text-primary focus:ring-primary h-4 w-4 shrink-0"
                />
                <span className="font-medium text-foreground">
                  Publish immediately on public student resources portal
                </span>
              </label>

              {/* Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-border shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto h-11 sm:h-8 px-3.5 rounded-xl border border-border text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto h-11 sm:h-8 px-4 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{editingResource ? "Save Changes" : "Publish"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}