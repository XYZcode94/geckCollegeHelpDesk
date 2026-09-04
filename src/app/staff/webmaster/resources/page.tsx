"use client";

import React, { useEffect, useState, useMemo } from "react";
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
} from "lucide-react";

interface StudentResourceItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  description?: string | null;
  externalUrl?: string | null;
  fileUrl?: string | null;
  fileName?: string | null;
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
];

export default function StudentResourcesManager() {
  const [resources, setResources] = useState<StudentResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<StudentResourceItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    category: RESOURCE_CATEGORIES[0],
    description: "",
    externalUrl: "",
    fileName: "",
    inchargeName: "",
    contactEmail: "",
    contactPhone: "",
    isActive: true,
  });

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
    setSelectedFile(null);
    setFormData({
      title: "",
      slug: "",
      category: RESOURCE_CATEGORIES[0],
      description: "",
      externalUrl: "",
      fileName: "",
      inchargeName: "",
      contactEmail: "",
      contactPhone: "",
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: StudentResourceItem) => {
    setEditingResource(item);
    setSelectedFile(null);
    setFormData({
      title: item.title,
      slug: item.slug,
      category: item.category,
      description: item.description || "",
      externalUrl: item.externalUrl || "",
      fileName: item.fileName || "",
      inchargeName: item.inchargeName || "",
      contactEmail: item.contactEmail || "",
      contactPhone: item.contactPhone || "",
      isActive: item.isActive,
    });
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setActionError(null);

    try {
      let fileUrl = editingResource?.fileUrl || null;
      let fileName = formData.fileName;

      if (selectedFile) {
        const uploadData = new FormData();
        uploadData.append("file", selectedFile);
        uploadData.append("folder", "student-resources");

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: uploadData,
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok || !uploadJson.success) {
          throw new Error(uploadJson.message || "File upload failed.");
        }
        fileUrl = uploadJson.url || uploadJson.fileUrl;
        fileName = selectedFile.name;
      }

      const payload = {
        ...formData,
        fileUrl,
        fileName: fileName || null,
        externalUrl: formData.externalUrl.trim() || null,
        inchargeName: formData.inchargeName.trim() || null,
        contactEmail: formData.contactEmail.trim().toLowerCase() || null,
        contactPhone: formData.contactPhone.trim() || null,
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
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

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
      const matchesSearch =
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        (item.inchargeName && item.inchargeName.toLowerCase().includes(q)) ||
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
      {/* Action Header */}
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
            Publish academic schedules, circular rotas, syllabus downloads, and support desk portals.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 shadow-xs cursor-pointer self-start sm:self-auto shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Add New Resource</span>
        </button>
      </div>

      {/* Error Banner */}
      {actionError && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-medium break-words">{actionError}</span>
        </div>
      )}

      {/* Filter Row */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-card border border-border p-3 rounded-2xl shadow-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <input
            type="text"
            placeholder="Search resource titles, in-charge contacts, slugs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 border border-input rounded-xl bg-background text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 self-end md:self-auto shrink-0">
          <Filter className="h-3.5 w-3.5 text-muted-foreground hidden sm:block shrink-0" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="py-1.5 px-2.5 text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer"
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
            className="py-1.5 px-2.5 text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer"
          >
            <option value="ALL">All Visibility</option>
            <option value="ACTIVE">Published</option>
            <option value="INACTIVE">Draft</option>
          </select>

          <button
            onClick={fetchResources}
            disabled={loading}
            className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition cursor-pointer disabled:opacity-50 shrink-0"
            title="Refresh list"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Content Feed Table Container */}
      <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span>Synchronizing resource directory...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground space-y-3">
            <Layers className="h-8 w-8 mx-auto text-muted-foreground/60" />
            <p>No student resources match your filters. Click &quot;Add New Resource&quot; to publish an entry.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/20 text-muted-foreground font-semibold">
                  <th className="py-3 px-4 w-[35%]">Resource & Category</th>
                  <th className="py-3 px-3 w-[25%]">Public Access / Asset</th>
                  <th className="py-3 px-3 w-[20%]">In-Charge Contact</th>
                  <th className="py-3 px-3 w-[10%]">Live Status</th>
                  <th className="py-3 px-4 text-right w-[10%]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((item) => (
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
                        {item.fileUrl && (
                          <a
                            href={item.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-primary hover:underline text-[11px] font-medium truncate max-w-full"
                          >
                            <FileText className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                            <span className="truncate">{item.fileName || "Download PDF"}</span>
                          </a>
                        )}
                        {item.externalUrl && (
                          <div className="truncate">
                            <a
                              href={item.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground text-[10px] truncate max-w-[180px]"
                            >
                              <ExternalLink className="h-3 w-3 shrink-0" />
                              <span className="truncate">{item.externalUrl}</span>
                            </a>
                          </div>
                        )}
                        {!item.fileUrl && !item.externalUrl && (
                          <span className="text-muted-foreground text-[10px]">No attachment</span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 min-w-0">
                      {item.inchargeName ? (
                        <div className="space-y-0.5">
                          <div className="font-medium text-foreground flex items-center gap-1 truncate">
                            <User className="h-3 w-3 text-muted-foreground shrink-0" />
                            <span className="truncate">{item.inchargeName}</span>
                          </div>
                          {item.contactEmail && (
                            <div className="text-[10px] text-muted-foreground flex items-center gap-1 truncate">
                              <Mail className="h-2.5 w-2.5 shrink-0" />
                              <span className="truncate">{item.contactEmail}</span>
                            </div>
                          )}
                          {item.contactPhone && (
                            <div className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono truncate">
                              <Phone className="h-2.5 w-2.5 shrink-0" />
                              <span className="truncate">{item.contactPhone}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-[10px]">Unassigned</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <button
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
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                          title="Edit Resource"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, item.title)}
                          className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                          title="Delete Resource"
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

      {/* Editor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-xl rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-2xl space-y-4 text-foreground max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-border/80 pb-3 shrink-0">
              <h2 className="text-base font-bold truncate pr-2">
                {editingResource ? "Update Student Resource" : "Create Student Resource"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs overflow-y-auto pr-1 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Resource Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Academic Calendar 2026-27"
                    value={formData.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">URL Slug *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. academic-calendar-2026"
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

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Resource Category *</label>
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
                <label className="font-semibold text-foreground">Description & Overview</label>
                <textarea
                  rows={3}
                  placeholder="Provide circular instructions, session rules, or venue details..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">
                    Upload Attachment (PDF/Doc)
                  </label>
                  <label className="flex items-center justify-center gap-2 h-9 px-3 rounded-xl border border-dashed border-border bg-muted/20 hover:bg-muted/40 cursor-pointer transition">
                    <Upload className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground truncate max-w-[150px]">
                      {selectedFile ? selectedFile.name : formData.fileName || "Choose file"}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
                      }}
                    />
                  </label>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">
                    External Link / Portal URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formData.externalUrl}
                    onChange={(e) => setFormData({ ...formData, externalUrl: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">In-Charge Name</label>
                  <input
                    type="text"
                    placeholder="Dr. S. K. Verma"
                    value={formData.inchargeName}
                    onChange={(e) => setFormData({ ...formData, inchargeName: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Contact Email</label>
                  <input
                    type="email"
                    placeholder="counseling@gec.ac.in"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2 lg:col-span-1">
                  <label className="font-semibold text-foreground">Contact Phone</label>
                  <input
                    type="tel"
                    placeholder="9876543210"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary shadow-xs"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-border bg-muted/20 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <span className="font-medium text-foreground">
                  Publish immediately on public student resources page
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="h-8 px-3.5 rounded-xl border border-border text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-8 px-4 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer shadow-xs"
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