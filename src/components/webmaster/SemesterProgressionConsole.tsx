"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CalendarCog,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  History,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";

type TabKey = "overview" | "session" | "promote" | "corrections" | "history";

interface BatchRuleItem {
  admissionYear: number;
  regularSemester: number;
  lateralSemester: number;
  batchDurationRegular: number;
  batchDurationLateral: number;
  allowRegistration: boolean;
  progressionMode: "CONFIGURED" | "EXCEPTIONAL" | "HOLD";
  notes?: string;
}

interface ProgressionConfigData {
  activeSession: string;
  semesterCycle: "ODD" | "EVEN";
  batchRules: BatchRuleItem[];
  updatedAt: string | null;
  updatedByName: string | null;
}

interface BatchGroupItem {
  admissionYear: number;
  admissionType: string;
  total: number;
  semesters: Record<string, number>;
}

interface DeptGroupItem {
  department: string;
  total: number;
  semesters: Record<string, number>;
}

interface CorrectionRequestRow {
  id: string;
  studentId: string;
  currentSemester: number;
  requestedSemester: number;
  department: string;
  admissionYear: number;
  admissionType: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  adminRemarks: string | null;
  reviewedByName: string | null;
  reviewedByRole: string | null;
  reviewedAt: string | null;
  createdAt: string;
  student: {
    id: string;
    regNo: string;
    rollNo: string;
    fullName: string;
    email: string;
    department: string;
    currentSemester: number;
    admissionYear: number;
    admissionType: string;
    academicYear: string;
  };
}

interface PromotionHistoryRow {
  id: string;
  operationType: string;
  academicSession: string;
  department: string;
  admissionYear: number | null;
  admissionType: string | null;
  fromSemester: number;
  toSemester: number;
  affectedCount: number;
  affectedStudents: Array<{
    studentId: string;
    regNo: string;
    rollNo: string;
    fullName: string;
    department: string;
    previousSemester: number;
    newSemester: number;
  }>;
  excludedStudentIds: string[];
  reason: string | null;
  performedByName: string;
  performedByRole: string;
  createdAt: string;
}

interface OverviewPayload {
  config: ProgressionConfigData;
  summary: {
    totalActiveStudents: number;
    pendingCorrections: number;
    totalPromotions: number;
    batchCount: number;
    departmentCount: number;
  };
  semesterDistribution: Array<{ semester: number; count: number }>;
  byBatch: BatchGroupItem[];
  byDepartment: DeptGroupItem[];
  departments: string[];
  correctionRequests: CorrectionRequestRow[];
  history: PromotionHistoryRow[];
}

interface PreviewStudent {
  id: string;
  regNo: string;
  rollNo: string;
  fullName: string;
  department: string;
  admissionYear: number;
  admissionType: string;
  currentSemester: number;
  academicYear: string;
}

export function SemesterProgressionConsole() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("overview");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Session Config state
  const [activeSession, setActiveSession] = useState("2026-2027");
  const [semesterCycle, setSemesterCycle] = useState<"ODD" | "EVEN">("ODD");
  const [batchRules, setBatchRules] = useState<BatchRuleItem[]>([]);
  const [newYearInput, setNewYearInput] = useState(String(new Date().getFullYear()));
  const [savingConfig, setSavingConfig] = useState(false);

  // Bulk Promotion state
  const [promoDept, setPromoDept] = useState("ALL");
  const [promoBatch, setPromoBatch] = useState("ALL");
  const [promoType, setPromoType] = useState("ALL");
  const [fromSemester, setFromSemester] = useState(4);
  const [toSemester, setToSemester] = useState(5);
  const [promoReason, setPromoReason] = useState("");
  const [previewStudents, setPreviewStudents] = useState<PreviewStudent[] | null>(null);
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [previewKey, setPreviewKey] = useState("");
  const [previewBusy, setPreviewBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [executingPromo, setExecutingPromo] = useState(false);

  // Corrections & Direct Update state
  const [corrFilter, setCorrFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("PENDING");
  const [remarksById, setRemarksById] = useState<Record<string, string>>({});
  const [targetSemById, setTargetSemById] = useState<Record<string, number>>({});
  const [busyCorrId, setBusyCorrId] = useState<string | null>(null);

  const [studentQuery, setStudentQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PreviewStudent[]>([]);
  const [searchingStudents, setSearchingStudents] = useState(false);
  const [manualStudent, setManualStudent] = useState<PreviewStudent | null>(null);
  const [manualTargetSem, setManualTargetSem] = useState(5);
  const [manualReason, setManualReason] = useState("");
  const [manualBusy, setManualBusy] = useState(false);

  // History expand
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

  const loadWorkspace = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch("/api/staff/webmaster/progression", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        router.replace("/staff/login?from=/staff/webmaster/semester-progression");
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to load Academic Progression console.");
      }
      setData(json);
      setActiveSession(json.config.activeSession);
      setSemesterCycle(json.config.semesterCycle);
      setBatchRules(json.config.batchRules);
    } catch (err: unknown) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load progression workspace.",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    fetch("/api/staff/webmaster/progression", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) {
          router.replace("/staff/login?from=/staff/webmaster/semester-progression");
          return null;
        }
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Failed to load Academic Progression console.");
        }
        return json as OverviewPayload;
      })
      .then((json) => {
        if (!active || !json) return;
        setData(json);
        setActiveSession(json.config.activeSession);
        setSemesterCycle(json.config.semesterCycle);
        setBatchRules(json.config.batchRules);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setBanner({
          type: "error",
          text: err instanceof Error ? err.message : "Failed to load progression workspace.",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const knownBatchYears = useMemo(() => {
    const years = new Set<number>();
    for (const r of batchRules) years.add(r.admissionYear);
    for (const b of data?.byBatch ?? []) years.add(b.admissionYear);
    return Array.from(years).sort((a, b) => b - a);
  }, [batchRules, data]);

  const filteredCorrections = useMemo(() => {
    const list = data?.correctionRequests ?? [];
    if (corrFilter === "ALL") return list;
    return list.filter((c) => c.status === corrFilter);
  }, [data, corrFilter]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setSavingConfig(true);
    try {
      const res = await fetch("/api/staff/webmaster/progression/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activeSession: activeSession.trim(),
          semesterCycle,
          batchRules,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to save session configuration.");
      }
      setBanner({ type: "success", text: json.message || "Academic session configuration updated." });
      await loadWorkspace(false);
    } catch (err: unknown) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Configuration save failed.",
      });
    } finally {
      setSavingConfig(false);
    }
  };

  const handleAddBatchRule = () => {
    const year = Number.parseInt(newYearInput.trim(), 10);
    if (!Number.isInteger(year) || year < 2018 || year > 2035) {
      setBanner({ type: "error", text: "Admission year must be between 2018 and 2035." });
      return;
    }
    if (batchRules.some((r) => r.admissionYear === year)) {
      setBanner({ type: "error", text: `Batch ${year} already has a progression rule.` });
      return;
    }
    setBatchRules((prev) => [
      {
        admissionYear: year,
        regularSemester: 1,
        lateralSemester: 3,
        batchDurationRegular: 4,
        batchDurationLateral: 3,
        allowRegistration: true,
        progressionMode: "CONFIGURED",
        notes: "",
      },
      ...prev,
    ]);
  };

  const handlePreviewPromotion = async () => {
    setBanner(null);
    setPreviewBusy(true);
    setExcludedIds([]);
    try {
      const res = await fetch("/api/staff/webmaster/progression/bulk-promote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dryRun: true,
          department: promoDept,
          admissionYear: promoBatch === "ALL" ? null : Number(promoBatch),
          admissionType: promoType === "ALL" ? null : promoType,
          fromSemester,
          toSemester,
          excludedStudentIds: [],
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Preview failed.");
      }
      setPreviewStudents(json.students ?? []);
      setPreviewKey(
        `bulk-${Date.now()}-${promoDept.slice(0, 8)}-${promoBatch}-${fromSemester}-${toSemester}`
      );
    } catch (err: unknown) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to preview eligible students.",
      });
    } finally {
      setPreviewBusy(false);
    }
  };

  const toggleExclusion = (id: string) => {
    setExcludedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const eligiblePreviewCount = useMemo(() => {
    if (!previewStudents) return 0;
    const ex = new Set(excludedIds);
    return previewStudents.filter((s) => !ex.has(s.id)).length;
  }, [previewStudents, excludedIds]);

  const handleExecutePromotion = async () => {
    setExecutingPromo(true);
    setBanner(null);
    try {
      const res = await fetch("/api/staff/webmaster/progression/bulk-promote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dryRun: false,
          department: promoDept,
          admissionYear: promoBatch === "ALL" ? null : Number(promoBatch),
          admissionType: promoType === "ALL" ? null : promoType,
          fromSemester,
          toSemester,
          excludedStudentIds: excludedIds,
          academicSession: activeSession,
          reason: promoReason.trim() || null,
          idempotencyKey: previewKey,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Bulk promotion failed.");
      }
      setConfirmOpen(false);
      setPreviewStudents(null);
      setExcludedIds([]);
      setPromoReason("");
      setBanner({ type: "success", text: json.message });
      await loadWorkspace(false);
      setTab("history");
    } catch (err: unknown) {
      setConfirmOpen(false);
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to execute bulk promotion.",
      });
    } finally {
      setExecutingPromo(false);
    }
  };

  const handleCorrectionAction = async (
    reqItem: CorrectionRequestRow,
    action: "APPROVE" | "REJECT"
  ) => {
    setBanner(null);
    setBusyCorrId(reqItem.id);
    try {
      const res = await fetch("/api/staff/webmaster/progression/corrections", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          requestId: reqItem.id,
          targetSemester:
            action === "APPROVE"
              ? targetSemById[reqItem.id] ?? reqItem.requestedSemester
              : undefined,
          adminRemarks: remarksById[reqItem.id] || "",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to process correction report.");
      }
      setBanner({ type: "success", text: json.message });
      await loadWorkspace(false);
    } catch (err: unknown) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Action failed.",
      });
    } finally {
      setBusyCorrId(null);
    }
  };

  const handleSearchStudents = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchingStudents(true);
    try {
      const res = await fetch(
        `/api/staff/webmaster/progression/corrections?query=${encodeURIComponent(studentQuery.trim())}`,
        { cache: "no-store" }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Student lookup failed.");
      }
      setSearchResults(json.students ?? []);
    } catch (err: unknown) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Search failed.",
      });
    } finally {
      setSearchingStudents(false);
    }
  };

  const handleManualUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualStudent) return;
    setManualBusy(true);
    setBanner(null);
    try {
      const res = await fetch("/api/staff/webmaster/progression/corrections", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "MANUAL_UPDATE",
          studentId: manualStudent.id,
          targetSemester: manualTargetSem,
          reason: manualReason.trim(),
          idempotencyKey: `manual-${manualStudent.id}-${manualTargetSem}-${Date.now()}`,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to update student semester.");
      }
      setManualStudent(null);
      setManualReason("");
      setSearchResults([]);
      setBanner({ type: "success", text: json.message });
      await loadWorkspace(false);
    } catch (err: unknown) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Update failed.",
      });
    } finally {
      setManualBusy(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 py-16 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
        <p className="text-xs font-mono text-muted-foreground">
          LOADING_ACADEMIC_PROGRESSION...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {/* Header */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-[11px] font-bold uppercase tracking-wider text-primary">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Academic Management · Semester Progression</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
            Semester Progression Control Desk
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Active Session:{" "}
            <strong className="text-foreground font-mono">
              {data?.config.activeSession || activeSession}
            </strong>{" "}
            ({data?.config.semesterCycle || semesterCycle} Cycle) · Governed across Website V1, Website V2 &amp; Android
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadWorkspace(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold transition cursor-pointer shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-primary" : ""}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {banner && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${
            banner.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="p-1 hover:opacity-70 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {[
          { key: "overview", label: "Overview", icon: Layers },
          { key: "session", label: "Academic Session", icon: CalendarCog },
          { key: "promote", label: "Bulk Promotion", icon: Users },
          {
            key: "corrections",
            label: `Corrections (${data?.summary.pendingCorrections ?? 0})`,
            icon: ClipboardCheck,
          },
          { key: "history", label: "Promotion History", icon: History },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key as TabKey)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                active
                  ? "bg-primary text-primary-foreground border-primary shadow-xs"
                  : "bg-card text-muted-foreground border-border hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB A: OVERVIEW */}
      {tab === "overview" && data && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Active Students
              </span>
              <p className="text-2xl font-black text-foreground">
                {data.summary.totalActiveStudents}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Across {data.summary.departmentCount} departments
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Pending Corrections
              </span>
              <p className="text-2xl font-black text-amber-600 dark:text-amber-400">
                {data.summary.pendingCorrections}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Student mismatch reports
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Promotion Operations
              </span>
              <p className="text-2xl font-black text-foreground">
                {data.summary.totalPromotions}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Logged audit runs
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Active Session
              </span>
              <p className="text-xl font-black font-mono text-primary">
                {data.config.activeSession}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {data.config.semesterCycle} Semester Cycle
              </p>
            </div>
          </div>

          {/* Semester Distribution */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground">
              Current Semester Distribution (Sem 1 – Sem 8)
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {data.semesterDistribution.map((s) => (
                <div
                  key={s.semester}
                  className="rounded-xl border border-border bg-muted/20 p-3 text-center space-y-1"
                >
                  <span className="text-[10px] font-mono font-bold uppercase text-muted-foreground">
                    Semester {s.semester}
                  </span>
                  <p className="text-xl font-black text-foreground">{s.count}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Batch & Department Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3 overflow-x-auto">
              <h2 className="text-sm font-bold text-foreground">
                Students by Admission Batch
              </h2>
              {data.byBatch.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4">
                  No active student accounts recorded yet.
                </p>
              ) : (
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-3 font-semibold">Batch Year</th>
                      <th className="py-2 pr-3 font-semibold">Entry</th>
                      <th className="py-2 pr-3 font-semibold">Semesters</th>
                      <th className="py-2 font-semibold text-right">Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.byBatch.map((row) => (
                      <tr
                        key={`${row.admissionYear}-${row.admissionType}`}
                        className="border-b border-border/50"
                      >
                        <td className="py-2.5 pr-3 font-mono font-bold">
                          {row.admissionYear}
                        </td>
                        <td className="py-2.5 pr-3">
                          {row.admissionType.replace(/_/g, " ")}
                        </td>
                        <td className="py-2.5 pr-3 text-muted-foreground">
                          {Object.entries(row.semesters)
                            .map(([sem, cnt]) => `Sem ${sem} (${cnt})`)
                            .join(", ")}
                        </td>
                        <td className="py-2.5 text-right font-bold">{row.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 space-y-3 overflow-x-auto">
              <h2 className="text-sm font-bold text-foreground">
                Department-Wise Student Counts
              </h2>
              {data.byDepartment.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4">
                  No department enrollments recorded yet.
                </p>
              ) : (
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-3 font-semibold">Department</th>
                      <th className="py-2 pr-3 font-semibold">Sem Breakdown</th>
                      <th className="py-2 font-semibold text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.byDepartment.map((dept) => (
                      <tr key={dept.department} className="border-b border-border/50">
                        <td className="py-2.5 pr-3 font-semibold">{dept.department}</td>
                        <td className="py-2.5 pr-3 text-muted-foreground">
                          {Object.entries(dept.semesters)
                            .map(([sem, cnt]) => `S${sem}:${cnt}`)
                            .join(" · ")}
                        </td>
                        <td className="py-2.5 text-right font-bold">{dept.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB B: ACADEMIC SESSION */}
      {tab === "session" && (
        <form
          onSubmit={handleSaveConfig}
          className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-6"
        >
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground">
              Official Academic Session &amp; Registration Progression Rules
            </h2>
            <p className="text-xs text-muted-foreground">
              Configure the active session and the official semester assigned to each admission batch.
              Students are never auto-promoted based solely on calendar dates.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">
                Active Academic Session
              </label>
              <input
                type="text"
                value={activeSession}
                onChange={(e) => setActiveSession(e.target.value)}
                placeholder="2026-2027"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">
                Semester Cycle
              </label>
              <select
                value={semesterCycle}
                onChange={(e) => setSemesterCycle(e.target.value as "ODD" | "EVEN")}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm"
              >
                <option value="ODD">Odd Semester (Sem 1, 3, 5, 7)</option>
                <option value="EVEN">Even Semester (Sem 2, 4, 6, 8)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">
                Add Admission Batch Year
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={2018}
                  max={2035}
                  value={newYearInput}
                  onChange={(e) => setNewYearInput(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm font-mono"
                />
                <button
                  type="button"
                  onClick={handleAddBatchRule}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-border bg-muted hover:bg-muted/80 text-xs font-bold cursor-pointer shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border border-border rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 border-b border-border text-muted-foreground">
                <tr>
                  <th className="p-3 font-semibold">Batch</th>
                  <th className="p-3 font-semibold">Regular Sem</th>
                  <th className="p-3 font-semibold">Lateral Sem</th>
                  <th className="p-3 font-semibold">Mode</th>
                  <th className="p-3 font-semibold">Registration</th>
                  <th className="p-3 font-semibold">Notes</th>
                  <th className="p-3 font-semibold text-right">Remove</th>
                </tr>
              </thead>
              <tbody>
                {batchRules.map((rule, idx) => (
                  <tr key={rule.admissionYear} className="border-b border-border/50">
                    <td className="p-3 font-mono font-bold">{rule.admissionYear}</td>
                    <td className="p-3">
                      <select
                        value={rule.regularSemester}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setBatchRules((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, regularSemester: val } : r))
                          );
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-border bg-background font-mono"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                          <option key={s} value={s}>
                            Sem {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <select
                        value={rule.lateralSemester}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setBatchRules((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, lateralSemester: val } : r))
                          );
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-border bg-background font-mono"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                          <option key={s} value={s}>
                            Sem {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <select
                        value={rule.progressionMode}
                        onChange={(e) => {
                          const val = e.target.value as BatchRuleItem["progressionMode"];
                          setBatchRules((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, progressionMode: val } : r))
                          );
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-border bg-background"
                      >
                        <option value="CONFIGURED">Configured (Strict)</option>
                        <option value="EXCEPTIONAL">Exceptional (Custom Sem)</option>
                        <option value="HOLD">Hold Cohort</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rule.allowRegistration}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setBatchRules((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, allowRegistration: checked } : r
                              )
                            );
                          }}
                        />
                        <span>{rule.allowRegistration ? "Open" : "Closed"}</span>
                      </label>
                    </td>
                    <td className="p-3">
                      <input
                        type="text"
                        value={rule.notes || ""}
                        onChange={(e) => {
                          const notes = e.target.value;
                          setBatchRules((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, notes } : r))
                          );
                        }}
                        placeholder="Optional academic note"
                        className="w-full min-w-[160px] px-2.5 py-1.5 rounded-lg border border-border bg-background"
                      />
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        disabled={batchRules.length <= 1}
                        onClick={() =>
                          setBatchRules((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1.5 text-destructive hover:bg-destructive/10 rounded-lg disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingConfig}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition cursor-pointer disabled:opacity-50"
            >
              {savingConfig && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Save Session &amp; Batch Rules</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB C: BULK PROMOTION */}
      {tab === "promote" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-foreground">
                Bulk Semester Promotion Wizard
              </h2>
              <p className="text-xs text-muted-foreground">
                Preview matching active students first, exclude individual students with backlogs or breaks,
                and confirm atomic promotion.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-muted-foreground uppercase">
                  Department
                </label>
                <select
                  value={promoDept}
                  onChange={(e) => {
                    setPromoDept(e.target.value);
                    setPreviewStudents(null);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-xs"
                >
                  <option value="ALL">All Departments</option>
                  {(data?.departments ?? []).map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-muted-foreground uppercase">
                  Admission Batch
                </label>
                <select
                  value={promoBatch}
                  onChange={(e) => {
                    setPromoBatch(e.target.value);
                    setPreviewStudents(null);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-xs font-mono"
                >
                  <option value="ALL">All Batches</option>
                  {knownBatchYears.map((yr) => (
                    <option key={yr} value={String(yr)}>
                      {yr} Batch
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-muted-foreground uppercase">
                  Admission Type
                </label>
                <select
                  value={promoType}
                  onChange={(e) => {
                    setPromoType(e.target.value);
                    setPreviewStudents(null);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-xs"
                >
                  <option value="ALL">All Entry Types</option>
                  <option value="REGULAR">Regular</option>
                  <option value="LATERAL_ENTRY">Lateral Entry</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-muted-foreground uppercase">
                  From Semester
                </label>
                <select
                  value={fromSemester}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setFromSemester(next);
                    if (next < 8 && toSemester === next) setToSemester(next + 1);
                    setPreviewStudents(null);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-xs font-mono"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-muted-foreground uppercase">
                  Target Semester
                </label>
                <select
                  value={toSemester}
                  onChange={(e) => {
                    setToSemester(Number(e.target.value));
                    setPreviewStudents(null);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-xs font-mono"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-muted-foreground uppercase">
                  Audit Note / Reason (Optional)
                </label>
                <input
                  type="text"
                  value={promoReason}
                  onChange={(e) => setPromoReason(e.target.value)}
                  placeholder={`e.g. Official ${activeSession} Sem ${fromSemester} -> Sem ${toSemester} progression`}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs"
                />
              </div>

              <button
                type="button"
                onClick={handlePreviewPromotion}
                disabled={previewBusy}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition cursor-pointer disabled:opacity-50"
              >
                {previewBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Preview Eligible Students</span>
              </button>
            </div>
          </div>

          {previewStudents !== null && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Promotion Preview: Sem {fromSemester} → Sem {toSemester}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Matched <strong>{previewStudents.length}</strong> · Eligible{" "}
                    <strong className="text-emerald-600 dark:text-emerald-400">
                      {eligiblePreviewCount}
                    </strong>{" "}
                    · Excluded <strong>{excludedIds.length}</strong>
                  </p>
                </div>

                {eligiblePreviewCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Promote {eligiblePreviewCount} Student(s)</span>
                  </button>
                )}
              </div>

              {previewStudents.length === 0 ? (
                <div className="p-6 rounded-xl border border-border bg-muted/20 text-center text-xs text-muted-foreground">
                  No active students match the selected department, batch, and current semester.
                </div>
              ) : (
                <div className="overflow-x-auto border border-border rounded-xl">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-muted/40 border-b border-border text-muted-foreground">
                      <tr>
                        <th className="p-3 font-semibold">Include</th>
                        <th className="p-3 font-semibold">Roll No</th>
                        <th className="p-3 font-semibold">Student</th>
                        <th className="p-3 font-semibold">Department</th>
                        <th className="p-3 font-semibold">Batch</th>
                        <th className="p-3 font-semibold">Current</th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewStudents.map((st) => {
                        const excluded = excludedIds.includes(st.id);
                        return (
                          <tr
                            key={st.id}
                            className={`border-b border-border/50 ${
                              excluded ? "opacity-50 bg-destructive/5" : ""
                            }`}
                          >
                            <td className="p-3">
                              <input
                                type="checkbox"
                                checked={!excluded}
                                onChange={() => toggleExclusion(st.id)}
                                className="h-4 w-4 cursor-pointer"
                              />
                            </td>
                            <td className="p-3 font-mono font-bold">{st.rollNo}</td>
                            <td className="p-3">
                              <div className="font-semibold">{st.fullName}</div>
                              <div className="text-[10px] font-mono text-muted-foreground">
                                Reg: {st.regNo}
                              </div>
                            </td>
                            <td className="p-3">{st.department}</td>
                            <td className="p-3 font-mono">
                              {st.admissionYear} ({st.admissionType.replace(/_/g, " ")})
                            </td>
                            <td className="p-3 font-mono font-bold">Sem {st.currentSemester}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB D: INDIVIDUAL CORRECTIONS & DIRECT OVERRIDE */}
      {tab === "corrections" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  Student Semester Correction Reports
                </h2>
                <p className="text-xs text-muted-foreground">
                  Review semester mismatch reports submitted from Student Profile across Web &amp; Android.
                </p>
              </div>
              <div className="flex gap-1.5">
                {(["PENDING", "APPROVED", "REJECTED", "ALL"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setCorrFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      corrFilter === status
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-muted-foreground border-border"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {filteredCorrections.length === 0 ? (
              <div className="p-6 rounded-xl border border-border bg-muted/20 text-center text-xs text-muted-foreground">
                No {corrFilter.toLowerCase()} semester correction requests.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredCorrections.map((reqItem) => {
                  const targetSem = targetSemById[reqItem.id] ?? reqItem.requestedSemester;
                  const busy = busyCorrId === reqItem.id;
                  return (
                    <div
                      key={reqItem.id}
                      className="rounded-xl border border-border bg-muted/15 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-foreground">
                              {reqItem.student.fullName}
                            </span>
                            <span className="text-[11px] font-mono bg-muted px-2 py-0.5 rounded">
                              {reqItem.student.rollNo} · {reqItem.department}
                            </span>
                            <span className="text-[11px] font-mono text-muted-foreground">
                              Batch {reqItem.admissionYear}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            Reported transition:{" "}
                            <strong className="text-foreground">
                              Sem {reqItem.currentSemester} → Sem {reqItem.requestedSemester}
                            </strong>{" "}
                            (Live DB currently: Sem {reqItem.student.currentSemester})
                          </p>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            reqItem.status === "PENDING"
                              ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                              : reqItem.status === "APPROVED"
                                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                : "bg-destructive/10 text-destructive border-destructive/20"
                          }`}
                        >
                          {reqItem.status}
                        </span>
                      </div>

                      <p className="text-xs text-foreground bg-background border border-border/70 rounded-lg p-3">
                        {reqItem.reason}
                      </p>

                      {reqItem.status === "PENDING" ? (
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                          <div className="sm:col-span-2">
                            <select
                              value={targetSem}
                              onChange={(e) =>
                                setTargetSemById((prev) => ({
                                  ...prev,
                                  [reqItem.id]: Number(e.target.value),
                                }))
                              }
                              className="w-full px-2.5 py-2 rounded-lg border border-border bg-background text-xs font-mono"
                            >
                              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                                <option key={s} value={s}>
                                  Set Sem {s}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="sm:col-span-6">
                            <input
                              type="text"
                              value={remarksById[reqItem.id] || ""}
                              onChange={(e) =>
                                setRemarksById((prev) => ({
                                  ...prev,
                                  [reqItem.id]: e.target.value,
                                }))
                              }
                              placeholder="Admin remarks (required for rejection)"
                              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs"
                            />
                          </div>
                          <div className="sm:col-span-4 flex gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleCorrectionAction(reqItem, "APPROVE")}
                              className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleCorrectionAction(reqItem, "REJECT")}
                              className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20 text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[11px] text-muted-foreground">
                          Reviewed by {reqItem.reviewedByName || "Administrator"} (
                          {reqItem.reviewedByRole || "ADMIN"}):{" "}
                          <span className="text-foreground">{reqItem.adminRemarks || "—"}</span>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Direct Authorized Individual Update */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">
                Authorized Individual Semester Adjustment
              </h3>
              <p className="text-xs text-muted-foreground">
                Search an active student (e.g. backlog hold, branch re-entry, lateral verification) and record an audited semester adjustment.
              </p>
            </div>

            <form onSubmit={handleSearchStudents} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="text"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  placeholder="Search by Name, Roll No, Registration No, or Department..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border bg-background text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={searchingStudents}
                className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {searchingStudents ? "Searching..." : "Search"}
              </button>
            </form>

            {searchResults.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {searchResults.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setManualStudent(st);
                      setManualTargetSem(st.currentSemester < 8 ? st.currentSemester + 1 : 8);
                    }}
                    className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                      manualStudent?.id === st.id
                        ? "border-primary bg-primary/10"
                        : "border-border bg-muted/15 hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>{st.fullName}</span>
                      <span className="font-mono text-primary">Sem {st.currentSemester}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {st.rollNo} · {st.department} · Batch {st.admissionYear}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {manualStudent && (
              <form
                onSubmit={handleManualUpdate}
                className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-foreground">
                    Adjusting: {manualStudent.fullName} ({manualStudent.rollNo}) · Currently Sem{" "}
                    {manualStudent.currentSemester}
                  </span>
                  <button
                    type="button"
                    onClick={() => setManualStudent(null)}
                    className="text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <select
                    value={manualTargetSem}
                    onChange={(e) => setManualTargetSem(Number(e.target.value))}
                    className="sm:col-span-3 px-3 py-2 rounded-xl border border-border bg-background text-xs font-mono"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={manualReason}
                    onChange={(e) => setManualReason(e.target.value)}
                    placeholder="Mandatory administrative audit reason..."
                    className="sm:col-span-6 px-3 py-2 rounded-xl border border-border bg-background text-xs"
                  />
                  <button
                    type="submit"
                    disabled={manualBusy}
                    className="sm:col-span-3 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {manualBusy ? "Saving..." : "Apply Update"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* TAB E: PROMOTION HISTORY */}
      {tab === "history" && data && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Auditable Semester Promotion Ledger
            </h2>
            <p className="text-xs text-muted-foreground">
              Immutable record of all bulk promotions, approved student corrections, and administrative overrides.
            </p>
          </div>

          {data.history.length === 0 ? (
            <div className="p-6 rounded-xl border border-border bg-muted/20 text-center text-xs text-muted-foreground">
              No promotion operations recorded yet.
            </div>
          ) : (
            <div className="space-y-3">
              {data.history.map((log) => {
                const expanded = expandedHistoryId === log.id;
                const list = Array.isArray(log.affectedStudents) ? log.affectedStudents : [];
                return (
                  <div
                    key={log.id}
                    className="rounded-xl border border-border bg-muted/15 p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary font-mono font-bold text-[10px]">
                          {log.operationType.replace(/_/g, " ")}
                        </span>
                        <span className="font-mono font-bold text-foreground flex items-center gap-1">
                          Sem {log.fromSemester}
                          <ArrowRight className="h-3 w-3 text-primary" />
                          Sem {log.toSemester}
                        </span>
                        <span className="text-muted-foreground">·</span>
                        <span className="font-mono text-muted-foreground">
                          {log.academicSession}
                        </span>
                        <span className="text-muted-foreground">·</span>
                        <span className="font-semibold">
                          {log.department}
                          {log.admissionYear ? ` (${log.admissionYear})` : ""}
                        </span>
                      </div>

                      <span className="text-[11px] font-mono text-muted-foreground">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span>
                        Affected:{" "}
                        <strong className="text-foreground">{log.affectedCount} student(s)</strong>
                        {log.excludedStudentIds.length > 0
                          ? ` (${log.excludedStudentIds.length} excluded)`
                          : ""}
                        {" · "}By{" "}
                        <strong className="text-foreground">{log.performedByName}</strong> (
                        {log.performedByRole})
                      </span>

                      {list.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedHistoryId(expanded ? null : log.id)
                          }
                          className="text-primary font-bold hover:underline cursor-pointer"
                        >
                          {expanded ? "Hide Student Roster" : `View ${list.length} Student(s)`}
                        </button>
                      )}
                    </div>

                    {log.reason && (
                      <p className="text-xs text-foreground/90">{log.reason}</p>
                    )}

                    {expanded && list.length > 0 && (
                      <div className="pt-2 border-t border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {list.map((st) => (
                          <div
                            key={st.studentId}
                            className="rounded-lg border border-border/70 bg-background px-2.5 py-1.5 text-[11px] flex justify-between items-center"
                          >
                            <span className="truncate font-medium">
                              {st.rollNo} · {st.fullName}
                            </span>
                            <span className="font-mono text-muted-foreground shrink-0 ml-2">
                              S{st.previousSemester}→S{st.newSemester}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-foreground">
              Confirm Bulk Semester Promotion
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              You are about to promote{" "}
              <strong className="text-foreground">{eligiblePreviewCount}</strong> student(s) from{" "}
              <strong>Semester {fromSemester}</strong> to <strong>Semester {toSemester}</strong> (
              {promoDept}
              {promoBatch !== "ALL" ? `, ${promoBatch} Batch` : ""}) for session{" "}
              <strong className="font-mono">{activeSession}</strong>.{" "}
              {excludedIds.length > 0
                ? `${excludedIds.length} excluded student(s) will remain in Semester ${fromSemester}.`
                : ""}
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={executingPromo}
                className="flex-1 py-2.5 rounded-xl border border-border text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleExecutePromotion()}
                disabled={executingPromo}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                {executingPromo && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Confirm &amp; Promote</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
