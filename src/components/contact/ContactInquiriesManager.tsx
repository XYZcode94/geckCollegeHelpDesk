"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  Mail,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Trash2,
  Loader2,
  RefreshCw,
  AlertCircle,
  Building2,
  User,
  Calendar,
  X,
  MessageSquare,
  Check,
  Settings,
  MapPin,
  Phone,
  Save,
} from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmDialog";

interface InquiryRecord {
  id: string;
  fullName: string;
  email: string;
  department: string;
  subject: string;
  message: string;
  status: "PENDING" | "RESOLVED" | "ARCHIVED";
  adminNote?: string | null;
  createdAt: string;
}

interface HelplineItem {
  title: string;
  number: string;
  type: "security" | "medical" | "fire" | "women";
}

export default function ContactInquiriesManager() {
  const confirm = useConfirm();
  const [activeTab, setActiveTab] = useState<"inquiries" | "settings">("inquiries");
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingConfig, setSavingConfig] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Inquiries Filters
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryRecord | null>(null);
  const [noteText, setNoteText] = useState("");
  const [updating, setUpdating] = useState(false);

  // Contact Page Settings Form State
  const [configForm, setConfigForm] = useState({
    campusAddress: "Govt. Engineering College Kishanganj, Mahesh Bathana, Bihar 855107",
    officeHours: "Monday to Friday: 09:00 AM – 05:00 PM IST (Excludes State Holidays)",
    officialEmail: "registrar@geckishanganj.ac.in",
    mapEmbedUrl: "",
    coordinatesText: "COORD: 26.1489° N, 87.9391° E",
  });

  const [helplines, setHelplines] = useState<HelplineItem[]>([
    { title: "Campus Security & Gate", number: "+91 1800-001-9911", type: "security" },
    { title: "Medical & Ambulance", number: "+91 1800-001-9912", type: "medical" },
    { title: "Fire Safety Desk", number: "+91 1800-001-9913", type: "fire" },
    { title: "Anti-Ragging / Women Cell", number: "+91 1800-001-9914", type: "women" },
  ]);

  const fetchData = async () => {
    setLoading(true);
    setActionError(null);
    try {
      const res = await fetch("/api/staff/webmaster/contact");
      if (res.status === 401 || res.status === 403) {
        window.location.href = "/staff/login?from=/staff/webmaster/inquiries";
        return;
      }
      const data = await res.json();
      if (data.success) {
        setInquiries(data.inquiries || []);
        if (data.config) {
          setConfigForm({
            campusAddress: data.config.campusAddress || "",
            officeHours: data.config.officeHours || "",
            officialEmail: data.config.officialEmail || "",
            mapEmbedUrl: data.config.mapEmbedUrl || "",
            coordinatesText: data.config.coordinatesText || "",
          });
          if (Array.isArray(data.config.emergencyHelplines) && data.config.emergencyHelplines.length > 0) {
            setHelplines(data.config.emergencyHelplines);
          }
        }
      }
    } catch {
      setActionError("Failed to fetch contact inquiries and settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSavePageSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setActionError(null);
    setSuccessMsg(null);

    try {
      const payload = {
        ...configForm,
        emergencyHelplines: helplines,
      };

      const res = await fetch("/api/staff/webmaster/contact", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save settings.");
      }

      setSuccessMsg("Contact page details updated successfully!");
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Error saving page details.");
    } finally {
      setSavingConfig(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string, note?: string) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/staff/webmaster/contact?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, adminNote: note }),
      });
      const data = await res.json();
      if (data.success) {
        setInquiries((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: newStatus as any, adminNote: note } : item))
        );
        if (selectedInquiry?.id === id) {
          setSelectedInquiry((prev) => (prev ? { ...prev, status: newStatus as any, adminNote: note } : null));
        }
      }
    } catch {
      setActionError("Failed to update status.");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirm({
      title: "Remove inquiry?",
      description: "Are you sure you want to remove this inquiry?",
      confirmLabel: "Remove",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/staff/webmaster/contact?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setInquiries((prev) => prev.filter((i) => i.id !== id));
        if (selectedInquiry?.id === id) setSelectedInquiry(null);
      }
    } catch {
      setActionError("Failed to delete inquiry.");
    }
  };

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((item) => {
      const q = search.toLowerCase();
      const matchesSearch =
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q);

      const matchesDept = departmentFilter === "ALL" || item.department === departmentFilter;
      const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [inquiries, search, departmentFilter, statusFilter]);

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-5">
        <div>
          <div className="flex items-center gap-2 text-primary font-semibold text-xs mb-1">
            <Mail className="h-4 w-4 shrink-0" />
            <span>Public Desk &amp; Departmental Ticketing</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground truncate">
            Official Inquiries &amp; Contact Page CMS
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5 max-w-2xl">
            Track incoming student &amp; parent questions, update resolution notes, and configure public page contact details.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex overflow-x-auto max-w-full items-center gap-1.5 p-1 rounded-xl bg-card border border-border self-start sm:self-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("inquiries")}
            className={`min-h-10 sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === "inquiries"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Inquiries ({inquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`min-h-10 sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 ${
              activeTab === "settings"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Edit Page Details</span>
          </button>
        </div>
      </div>

      {actionError && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ── TAB 1: Inquiries List ── */}
      {activeTab === "inquiries" && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-card border border-border p-3 rounded-2xl shadow-xs">
            <div className="relative flex-1 min-w-0 sm:min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <input
                type="text"
                placeholder="Search inquiries by name, email, subject, keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full min-h-11 sm:min-h-0 pl-9 pr-3 py-2 sm:py-1.5 border border-input rounded-xl bg-background text-base sm:text-xs outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 self-stretch md:self-auto shrink-0">
              <Filter className="h-3.5 w-3.5 text-muted-foreground hidden sm:block shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 py-2 sm:py-1.5 px-2.5 text-base sm:text-xs rounded-xl border border-input bg-background text-foreground outline-none cursor-pointer"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending Action</option>
                <option value="RESOLVED">Resolved</option>
                <option value="ARCHIVED">Archived</option>
              </select>
              <button
                onClick={fetchData}
                disabled={loading}
                aria-label="Sync inquiries"
                className="h-11 w-11 sm:h-auto sm:w-auto sm:p-2 inline-flex items-center justify-center rounded-xl border border-border hover:bg-muted text-muted-foreground transition cursor-pointer shrink-0"
                title="Sync"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Mobile Inquiry Cards */}
          <div className="md:hidden space-y-3">
            {loading ? (
              <div className="rounded-2xl border border-border bg-card py-16 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2 shadow-xs">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span>Loading inquiries...</span>
              </div>
            ) : filteredInquiries.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card p-12 text-center text-xs text-muted-foreground space-y-2 shadow-xs">
                <MessageSquare className="h-8 w-8 mx-auto text-muted-foreground/60" />
                <p>No contact inquiries match your filters.</p>
              </div>
            ) : (
              filteredInquiries.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedInquiry(item);
                    setNoteText(item.adminNote || "");
                  }}
                  className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3 text-xs cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-foreground flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span className="break-words">{item.fullName}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground font-mono break-all">{item.email}</div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                        item.status === "RESOLVED"
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                          : item.status === "ARCHIVED"
                          ? "bg-muted text-muted-foreground border-border"
                          : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                      }`}
                    >
                      {item.status === "RESOLVED" && <CheckCircle2 className="h-3 w-3" />}
                      {item.status === "PENDING" && <Clock className="h-3 w-3" />}
                      <span>{item.status}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-primary/10 border border-primary/20 text-primary font-bold text-[10px]">
                      <Building2 className="h-3 w-3 shrink-0" />
                      <span>{item.department}</span>
                    </span>
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3 shrink-0" />
                      <span>{new Date(item.createdAt).toLocaleString()}</span>
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">{item.subject}</div>
                    <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">{item.message}</p>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-border" onClick={(e) => e.stopPropagation()}>
                    {item.status === "PENDING" && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(item.id, "RESOLVED")}
                        className="h-10 px-3 rounded-xl border border-border text-emerald-600 hover:bg-emerald-500/10 transition inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Resolve</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label="Delete Ticket"
                      className="h-10 w-10 inline-flex items-center justify-center rounded-xl border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="hidden md:block rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
            {loading ? (
              <div className="py-16 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span>Loading inquiries...</span>
              </div>
            ) : filteredInquiries.length === 0 ? (
              <div className="p-12 text-center text-xs text-muted-foreground space-y-2">
                <MessageSquare className="h-8 w-8 mx-auto text-muted-foreground/60" />
                <p>No contact inquiries match your filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-muted/20 text-muted-foreground font-semibold">
                      <th className="py-3 px-4 w-[25%]">Sender &amp; Time</th>
                      <th className="py-3 px-3 w-[20%]">Division</th>
                      <th className="py-3 px-3 w-[35%]">Subject &amp; Snippet</th>
                      <th className="py-3 px-3 w-[10%]">Status</th>
                      <th className="py-3 px-4 text-right w-[10%]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredInquiries.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => {
                          setSelectedInquiry(item);
                          setNoteText(item.adminNote || "");
                        }}
                        className="hover:bg-muted/30 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-4 min-w-0">
                          <div className="font-bold text-foreground truncate flex items-center gap-1.5">
                            <User className="h-3 w-3 text-primary shrink-0" />
                            <span className="truncate">{item.fullName}</span>
                          </div>
                          <div className="text-[11px] text-muted-foreground font-mono truncate">{item.email}</div>
                          <div className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Calendar className="h-3 w-3 shrink-0" />
                            <span>{new Date(item.createdAt).toLocaleString()}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 min-w-0">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-primary/10 border border-primary/20 text-primary font-bold text-[10px]">
                            <Building2 className="h-3 w-3 shrink-0" />
                            <span className="truncate">{item.department}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-3 min-w-0">
                          <div className="font-semibold text-foreground truncate">{item.subject}</div>
                          <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">{item.message}</p>
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              item.status === "RESOLVED"
                                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                : item.status === "ARCHIVED"
                                ? "bg-muted text-muted-foreground border-border"
                                : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                            }`}
                          >
                            {item.status === "RESOLVED" && <CheckCircle2 className="h-3 w-3" />}
                            {item.status === "PENDING" && <Clock className="h-3 w-3" />}
                            <span>{item.status}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            {item.status === "PENDING" && (
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(item.id, "RESOLVED")}
                                className="p-1.5 rounded-lg border border-border text-emerald-600 hover:bg-emerald-500/10 transition cursor-pointer"
                                title="Mark Resolved"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                              title="Delete Ticket"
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
        </div>
      )}

      {/* ── TAB 2: Edit Contact Page Details ── */}
      {activeTab === "settings" && (
        <form onSubmit={handleSavePageSettings} className="space-y-6 max-w-4xl text-xs">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-xs">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2 border-b border-border pb-3">
              <MapPin className="h-4 w-4 text-primary" />
              Campus Location &amp; Communications
            </h2>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="font-semibold text-foreground">Campus Address</label>
                <input
                  type="text"
                  required
                  value={configForm.campusAddress}
                  onChange={(e) => setConfigForm({ ...configForm, campusAddress: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Office Working Hours</label>
                  <input
                    type="text"
                    required
                    value={configForm.officeHours}
                    onChange={(e) => setConfigForm({ ...configForm, officeHours: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Official Inquiry Email</label>
                  <input
                    type="email"
                    required
                    value={configForm.officialEmail}
                    onChange={(e) => setConfigForm({ ...configForm, officialEmail: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Google Maps Embed URL</label>
                  <input
                    type="text"
                    required
                    value={configForm.mapEmbedUrl}
                    onChange={(e) => setConfigForm({ ...configForm, mapEmbedUrl: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background font-mono text-[11px] outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Coordinates Text</label>
                  <input
                    type="text"
                    required
                    value={configForm.coordinatesText}
                    onChange={(e) => setConfigForm({ ...configForm, coordinatesText: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background font-mono text-[11px] outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4 Priority Helplines Section */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-xs">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2 border-b border-border pb-3">
              <Phone className="h-4 w-4 text-primary" />
              Priority Emergency Helplines (4 Lines)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {helplines.map((line, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-2">
                  <span className="font-bold text-primary uppercase text-[10px] block">
                    Line {idx + 1} ({line.type})
                  </span>
                  <input
                    type="text"
                    value={line.title}
                    onChange={(e) => {
                      const next = [...helplines];
                      next[idx].title = e.target.value;
                      setHelplines(next);
                    }}
                    placeholder="Helpline Title"
                    className="w-full h-8 px-2.5 rounded-lg border border-input bg-background text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={line.number}
                    onChange={(e) => {
                      const next = [...helplines];
                      next[idx].number = e.target.value;
                      setHelplines(next);
                    }}
                    placeholder="Phone Number"
                    className="w-full h-8 px-2.5 rounded-lg border border-input bg-background font-mono text-xs outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingConfig}
            className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs inline-flex items-center gap-2 shadow-xs hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {savingConfig ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save Contact Page Settings</span>
          </button>
        </form>
      )}

      {/* Ticket Details Inspection Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-2xl space-y-4 text-foreground max-h-[90dvh] flex flex-col overflow-hidden">
            <div className="flex items-start justify-between gap-3 border-b border-border/80 pb-3 shrink-0">
              <div className="min-w-0">
                <span className="text-[10px] font-mono text-muted-foreground block">
                  TICKET #{selectedInquiry.id.slice(-6).toUpperCase()}
                </span>
                <h2 className="text-base font-bold break-words pr-2">{selectedInquiry.subject}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                aria-label="Close modal"
                className="h-10 w-10 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs overflow-y-auto overscroll-contain pr-1 flex-1">
              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 p-3 rounded-xl bg-muted/20 border border-border/70">
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">Sender</span>
                  <span className="font-semibold text-foreground break-words">{selectedInquiry.fullName}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">Target Division</span>
                  <span className="font-semibold text-primary">{selectedInquiry.department}</span>
                </div>
                <div className="min-[360px]:col-span-2">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">Reply Email</span>
                  <a href={`mailto:${selectedInquiry.email}`} className="text-primary hover:underline font-mono break-all">
                    {selectedInquiry.email}
                  </a>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Message Query</span>
                <p className="p-3 rounded-xl border border-border bg-background leading-relaxed whitespace-pre-wrap break-words">
                  {selectedInquiry.message}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Admin Note / Action Log</span>
                <textarea
                  rows={3}
                  placeholder="Record internal resolution details or dispatch remarks..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-input bg-background outline-none resize-none focus:border-primary text-base sm:text-xs"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 pt-3 border-t border-border shrink-0">
              <button
                type="button"
                onClick={() => handleDelete(selectedInquiry.id)}
                className="w-full sm:w-auto min-h-11 sm:min-h-0 px-3 py-2 sm:py-1.5 rounded-xl border border-destructive/30 text-destructive hover:bg-destructive/10 text-xs font-semibold cursor-pointer"
              >
                Delete
              </button>

              <div className="flex flex-wrap items-center justify-end gap-2">
                {selectedInquiry.status !== "RESOLVED" ? (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => handleUpdateStatus(selectedInquiry.id, "RESOLVED", noteText)}
                    className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold transition cursor-pointer"
                  >
                    Mark as Resolved
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => handleUpdateStatus(selectedInquiry.id, "PENDING", noteText)}
                    className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-xl border border-border hover:bg-muted text-xs font-semibold cursor-pointer"
                  >
                    Reopen Ticket
                  </button>
                )}

                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus(selectedInquiry.id, selectedInquiry.status, noteText)}
                  className="flex-1 sm:flex-initial min-h-11 sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}