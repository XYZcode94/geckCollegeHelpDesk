"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldAlert,
  Save,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Users,
  ExternalLink,
  Plus,
  UserPlus,
  Phone,
  Mail,
  Crown,
  ChevronDown,
  ChevronUp,
  Settings2,
} from "lucide-react";

interface FacultyOption {
  id: string;
  fullName: string;
  email: string;
  defaultPhotoUrl?: string | null;
  designation?: string;
}

interface MemberItem {
  facultyId: string;
  isNew?: boolean;
  name: string;
  department: string;
  role: string;
  isHead: boolean;
  phone: string;
  email: string;
  photoUrl?: string;
}

export default function AntiRaggingManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [availableFaculty, setAvailableFaculty] = useState<FacultyOption[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [form, setForm] = useState({
    headerTitle: "",
    headerSubtitle: "",
    sheBoxUrl: "",
    statutoryNotice: "",
  });

  const [members, setMembers] = useState<MemberItem[]>([]);

  const fetchData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/staff/webmaster/anti-ragging");
      const data = await res.json();
      if (data.success) {
        if (data.config) {
          setForm({
            headerTitle: data.config.headerTitle || "",
            headerSubtitle: data.config.headerSubtitle || "",
            sheBoxUrl: data.config.sheBoxUrl || "",
            statutoryNotice: data.config.statutoryNotice || "",
          });

          if (Array.isArray(data.config.members)) {
            setMembers(
              data.config.members.map((m: any) => ({
                facultyId: m.facultyId || "NEW",
                isNew: false,
                name: m.faculty?.fullName || "",
                department: m.faculty?.department?.name || m.faculty?.designation || "",
                role: m.role || "Member",
                isHead: Boolean(m.isHead),
                phone: m.phone || m.faculty?.phone || "",
                email: m.email || m.faculty?.email || "",
                photoUrl: m.faculty?.defaultPhotoUrl || m.faculty?.staff?.avatarUrl || "",
              }))
            );
          }
        }

        if (Array.isArray(data.allFaculty)) {
          setAvailableFaculty(data.allFaculty);
        }
      }
    } catch {
      setErrorMsg("Failed to load Anti-Ragging configuration.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!successMsg) return;
    const id = setTimeout(() => setSuccessMsg(null), 3000);
    return () => clearTimeout(id);
  }, [successMsg]);

  const updateMember = (index: number, field: keyof MemberItem, val: any) => {
    const next = [...members];
    next[index] = { ...next[index], [field]: val };

    if (field === "facultyId") {
      if (val === "NEW") {
        next[index].isNew = true;
      } else {
        next[index].isNew = false;
        const selected = availableFaculty.find((f) => f.id === val);
        if (selected) {
          next[index].name = selected.fullName;
          next[index].email = selected.email || "";
          next[index].department = selected.designation || "";
          next[index].photoUrl = selected.defaultPhotoUrl || "";
        }
      }
    }

    // Only allow one Nodal Officer at a time
    if (field === "isHead" && val === true) {
      next.forEach((m, i) => {
        if (i !== index) m.isHead = false;
      });
    }

    setMembers(next);
  };

  const addExistingFaculty = () => {
    const first = availableFaculty[0];
    if (first) {
      setMembers((prev) => [
        ...prev,
        {
          facultyId: first.id,
          isNew: false,
          name: first.fullName,
          department: first.designation || "Faculty",
          role: "Member",
          isHead: false,
          phone: "",
          email: first.email || "",
          photoUrl: first.defaultPhotoUrl || "",
        },
      ]);
    } else {
      addNewCustomMember();
    }
  };

  const addNewCustomMember = () => {
    setMembers((prev) => [
      ...prev,
      {
        facultyId: "NEW",
        isNew: true,
        name: "",
        department: "",
        role: "Member",
        isHead: false,
        phone: "",
        email: "",
        photoUrl: "",
      },
    ]);
  };

  const removeMember = (index: number) => {
    setMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/staff/webmaster/anti-ragging", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, members }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save configuration.");
      }

      setSuccessMsg("Changes saved successfully to public page!");
      fetchData();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span>Loading committee configuration...</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Header Bar with Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-primary font-mono text-xs font-bold uppercase tracking-wider mb-1">
            <ShieldAlert className="h-4 w-4" />
            <span>Statutory Compliance Panel</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            Internal Committee &amp; Anti-Ragging Manager
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configure committee officers, contacts, SHe-Box gateway, and institutional legal advisories.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs shadow-sm hover:opacity-90 transition disabled:opacity-50 cursor-pointer shrink-0"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>Save Changes</span>
        </button>
      </div>

      {/* Status Notifications */}
      {successMsg && (
        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-medium">{errorMsg}</span>
        </div>
      )}

      {/* ── Section 1: Collapsible General Settings ── */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setSettingsOpen(!settingsOpen)}
          className="w-full flex items-center justify-between p-4 sm:p-5 hover:bg-muted/30 transition text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Settings2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Page Header &amp; Statutory Legal Directives
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Manage titles, subtitle acts, national SHe-Box URL, and inquiry deadlines.
              </p>
            </div>
          </div>
          <div className="text-muted-foreground p-1">
            {settingsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
        </button>

        {settingsOpen && (
          <div className="p-5 pt-0 border-t border-border/60 space-y-4 text-xs mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-foreground">Main Header Title</label>
                <input
                  type="text"
                  required
                  value={form.headerTitle}
                  onChange={(e) => setForm({ ...form, headerTitle: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-input bg-background outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">SHe-Box Official Portal URL</label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    required
                    value={form.sheBoxUrl}
                    onChange={(e) => setForm({ ...form, sheBoxUrl: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-input bg-background font-mono outline-none focus:border-primary"
                  />
                  <a
                    href={form.sheBoxUrl || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl border border-border hover:bg-muted text-muted-foreground"
                    title="Test URL"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Header Subtitle &amp; Act Notice</label>
              <textarea
                rows={2}
                required
                value={form.headerSubtitle}
                onChange={(e) => setForm({ ...form, headerSubtitle: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-input bg-background outline-none focus:border-primary resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Statutory Legal Redressal Directive</label>
              <textarea
                rows={3}
                required
                value={form.statutoryNotice}
                onChange={(e) => setForm({ ...form, statutoryNotice: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-input bg-background outline-none focus:border-primary resize-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Section 2: Committee Roster Directory ── */}
      <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        {/* Roster Header with Clean Quick-Add Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 border-b border-border gap-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Appointed Committee Roster ({members.length})
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Designate the Presiding Officer / Chairperson and roster members.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {availableFaculty.length > 0 && (
              <button
                type="button"
                onClick={addExistingFaculty}
                className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-muted/40 hover:bg-muted text-foreground text-xs font-semibold transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-primary" />
                <span>Link Faculty</span>
              </button>
            )}

            <button
              type="button"
              onClick={addNewCustomMember}
              className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-foreground text-background hover:opacity-90 text-xs font-bold transition cursor-pointer shadow-xs"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>+ Custom Member</span>
            </button>
          </div>
        </div>

        {/* Member Cards List */}
        <div className="divide-y divide-border">
          {members.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground space-y-2">
              <Users className="h-8 w-8 mx-auto text-muted-foreground/50" />
              <p>No committee members added yet.</p>
              <p className="text-[11px]">Click <strong>+ Link Faculty</strong> or <strong>+ Custom Member</strong> above to add.</p>
            </div>
          ) : (
            members.map((member, idx) => (
              <div
                key={idx}
                className={`p-4 sm:p-5 transition-colors ${
                  member.isHead ? "bg-primary/5" : "hover:bg-muted/10"
                }`}
              >
                <div className="space-y-4">
                  {/* Member Top Bar: Mode, Head Status, and Delete */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Avatar preview */}
                      <div className="relative h-10 w-10 rounded-xl overflow-hidden border border-border bg-muted flex items-center justify-center shrink-0">
                        {member.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={member.photoUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-bold text-xs text-muted-foreground">
                            {member.name?.trim()?.charAt(0) || `#${idx + 1}`}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-xs text-foreground break-words">
                            {member.name || `Member #${idx + 1}`}
                          </span>
                          {member.isHead && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase bg-primary text-primary-foreground">
                              <Crown className="h-2.5 w-2.5" />
                              Chairperson
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-muted-foreground block font-mono">
                          {member.isNew ? "Custom / External Entry" : "Linked Faculty Profile"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2 min-h-11 sm:min-h-0 cursor-pointer text-xs font-semibold text-foreground select-none">
                        <input
                          type="checkbox"
                          checked={member.isHead}
                          onChange={(e) => updateMember(idx, "isHead", e.target.checked)}
                          className="rounded border-border text-primary focus:ring-primary h-4 w-4 shrink-0"
                        />
                        <span>Presiding Officer</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => removeMember(idx)}
                        aria-label="Remove member"
                        className="h-10 w-10 sm:h-auto sm:w-auto sm:p-1.5 inline-flex items-center justify-center text-muted-foreground hover:text-destructive transition rounded-lg hover:bg-destructive/10 cursor-pointer"
                        title="Remove member"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Member Form Fields: Clean 4-column responsive layout */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    {/* Field 1: Name / Selection */}
                    {!member.isNew && availableFaculty.length > 0 ? (
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground block">
                          Faculty Profile
                        </label>
                        <select
                          value={member.facultyId}
                          onChange={(e) => updateMember(idx, "facultyId", e.target.value)}
                          className="w-full h-8 px-2 rounded-lg border border-input bg-background text-xs outline-none focus:border-primary"
                        >
                          {availableFaculty.map((fac) => (
                            <option key={fac.id} value={fac.id}>
                              {fac.fullName} ({fac.email})
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground block">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Dr. Jane Doe"
                          value={member.name}
                          onChange={(e) => updateMember(idx, "name", e.target.value)}
                          className="w-full h-8 px-2.5 rounded-lg border border-input bg-background outline-none text-xs focus:border-primary font-medium"
                        />
                      </div>
                    )}

                    {/* Field 2: Department */}
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground block">
                        Department / Designation
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Electrical Engineering"
                        value={member.department}
                        onChange={(e) => updateMember(idx, "department", e.target.value)}
                        className="w-full h-8 px-2.5 rounded-lg border border-input bg-background outline-none text-xs focus:border-primary"
                      />
                    </div>

                    {/* Field 3: Committee Role */}
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground block">
                        Committee Role
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Member / Nodal Officer"
                        value={member.role}
                        onChange={(e) => updateMember(idx, "role", e.target.value)}
                        className="w-full h-8 px-2.5 rounded-lg border border-input bg-background outline-none text-xs focus:border-primary"
                      />
                    </div>

                    {/* Field 4: Phone */}
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground block">
                        Phone Helpline
                      </label>
                      <div className="relative">
                        <Phone className="h-3 w-3 text-muted-foreground absolute left-2.5 top-2.5 pointer-events-none" />
                        <input
                          type="tel"
                          required
                          placeholder="Contact Number"
                          value={member.phone}
                          onChange={(e) => updateMember(idx, "phone", e.target.value)}
                          className="w-full h-8 pl-7 pr-2.5 rounded-lg border border-input bg-background font-mono outline-none text-xs focus:border-primary"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row: Email & Photo URL */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1 border-t border-border/40">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground block">
                        Official Email
                      </label>
                      <div className="relative">
                        <Mail className="h-3 w-3 text-muted-foreground absolute left-2.5 top-2.5 pointer-events-none" />
                        <input
                          type="email"
                          required
                          placeholder="official@geckishanganj.ac.in"
                          value={member.email}
                          onChange={(e) => updateMember(idx, "email", e.target.value)}
                          className="w-full h-8 pl-7 pr-2.5 rounded-lg border border-input bg-background font-mono outline-none text-xs focus:border-primary"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground block">
                          Photo / Cloudinary URL
                        </label>
                        <button
                          type="button"
                          onClick={() => updateMember(idx, "isNew", !member.isNew)}
                          className="text-[10px] text-primary hover:underline cursor-pointer"
                        >
                          {member.isNew ? "Switch to Faculty Dropdown" : "Edit Manually"}
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="https://res.cloudinary.com/... or /uploads/..."
                        value={member.photoUrl || ""}
                        onChange={(e) => updateMember(idx, "photoUrl", e.target.value)}
                        className="w-full h-8 px-2.5 rounded-lg border border-input bg-background font-mono text-xs outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}