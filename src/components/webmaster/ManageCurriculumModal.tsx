"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  X,
  Plus,
  Trash2,
  BookOpen,
  Loader2,
  AlertCircle,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/ToastProvider";

interface Course {
  id: string;
  code: string;
  title: string;
  credits: number;
  type: string;
  lectureHours?: number | null;
  lectureHoursDisplay?: string | null;
  tutorialHours?: number | null;
  practicalHours?: number | null;
  duration?: string | null;
}

interface Semester {
  id: string;
  semester: string;
  semesterNumber?: number | null;
  specialization?: string | null;
  courses: Course[];
}

interface ManageCurriculumModalProps {
  isOpen: boolean;
  onClose: () => void;
  departmentId: string;
  departmentName: string;
  departmentCode: string;
}

export function ManageCurriculumModal({
  isOpen,
  onClose,
  departmentId,
  departmentName,
  departmentCode,
}: ManageCurriculumModalProps) {
  const confirm = useConfirm();
  const toast = useToast();
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New Semester form state
  const [newSemesterTitle, setNewSemesterTitle] = useState("");
  const [addingSemester, setAddingSemester] = useState(false);

  // Active adding course per semester (keyed by semesterId)
  const [activeAddCourseSemId, setActiveAddCourseSemId] = useState<string | null>(null);
  const [courseForm, setCourseForm] = useState({
    code: "",
    title: "",
    credits: 3,
    type: "Theory",
  });
  const [addingCourse, setAddingCourse] = useState(false);

  const fetchCurriculum = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/staff/webmaster/curriculum?departmentId=${encodeURIComponent(departmentId)}`
      );
      const data = await res.json();
      if (data.success && Array.isArray(data.semesters)) {
        setSemesters(data.semesters);
      } else {
        setSemesters([]);
      }
    } catch {
      setError("Failed to fetch curriculum data.");
    } finally {
      setLoading(false);
    }
  }, [departmentId]);

  useEffect(() => {
    if (isOpen && departmentId) {
      fetchCurriculum();
    }
  }, [isOpen, departmentId, fetchCurriculum]);

  const handleCreateSemester = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSemesterTitle.trim()) return;

    setAddingSemester(true);
    setError(null);
    try {
      const res = await fetch("/api/staff/webmaster/curriculum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_SEMESTER",
          departmentId,
          semester: newSemesterTitle.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to create semester.");
      }

      setNewSemesterTitle("");
      fetchCurriculum();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error creating semester.");
    } finally {
      setAddingSemester(false);
    }
  };

  const handleDeleteSemester = async (semesterId: string, semTitle: string) => {
    const ok = await confirm({
      title: "Delete semester?",
      description: `Delete '${semTitle}' and all of its courses? This cannot be undone.`,
      confirmLabel: "Delete Semester",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/staff/webmaster/curriculum?semesterId=${semesterId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete semester.");
      }
      toast.success(`Deleted semester "${semTitle}".`);
      fetchCurriculum();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Error deleting semester.");
    }
  };

  const handleCreateCourse = async (semesterId: string) => {
    if (!courseForm.code.trim() || !courseForm.title.trim()) {
      toast.warning("Please provide both Course Code and Title.");
      return;
    }

    setAddingCourse(true);
    setError(null);
    try {
      const res = await fetch("/api/staff/webmaster/curriculum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_COURSE",
          semesterId,
          code: courseForm.code.trim(),
          title: courseForm.title.trim(),
          credits: Number(courseForm.credits) || 3,
          type: courseForm.type,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to create course.");
      }

      setCourseForm({ code: "", title: "", credits: 3, type: "Theory" });
      setActiveAddCourseSemId(null);
      fetchCurriculum();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error adding course.");
    } finally {
      setAddingCourse(false);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    try {
      const res = await fetch(`/api/staff/webmaster/curriculum?courseId=${courseId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete course.");
      }
      toast.success("Course removed.");
      fetchCurriculum();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Error deleting course.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in">
      <div className="relative w-full max-w-3xl rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-2xl space-y-4 text-foreground max-h-[90dvh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-primary font-bold text-[11px] uppercase tracking-wider mb-0.5">
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>BEU Curriculum &amp; Semester Scheme Management</span>
            </div>
            <h2 className="text-base font-bold text-foreground break-words">
              {departmentName} ({departmentCode})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="h-10 w-10 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium shrink-0">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto overscroll-contain pr-1 space-y-5 text-xs">
          {/* Add New Semester Form */}
          <form
            onSubmit={handleCreateSemester}
            className="p-3.5 rounded-xl border border-dashed border-primary/30 bg-primary/5 flex flex-col sm:flex-row sm:items-center gap-2.5"
          >
            <div className="flex items-center gap-1.5 font-bold text-foreground shrink-0">
              <GraduationCap className="h-4 w-4 text-primary" />
              <span>Add Semester:</span>
            </div>
            <input
              type="text"
              required
              placeholder="e.g. Semester V or Year 3"
              value={newSemesterTitle}
              onChange={(e) => setNewSemesterTitle(e.target.value)}
              className="flex-1 min-h-11 sm:min-h-0 h-11 sm:h-9 px-3 rounded-xl border border-input bg-background outline-none focus:border-primary text-base sm:text-xs"
            />
            <button
              type="submit"
              disabled={addingSemester || !newSemesterTitle.trim()}
              className="h-11 sm:h-9 px-4 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
            >
              {addingSemester ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              <span>Add Semester</span>
            </button>
          </form>

          {/* Semesters & Courses List */}
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span>Loading curriculum structure...</span>
            </div>
          ) : semesters.length === 0 ? (
            <div className="py-12 rounded-xl border border-dashed border-border text-center text-muted-foreground space-y-1">
              <p className="font-semibold">No semesters configured yet.</p>
              <p className="text-[11px]">Use the input above to add your first semester scheme.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {semesters.map((sem) => {
                const totalCredits = sem.courses.reduce((sum, c) => sum + (c.credits || 0), 0);
                const isAddingCourseThisSem = activeAddCourseSemId === sem.id;

                return (
                  <div
                    key={sem.id}
                    className="rounded-xl border border-border bg-card shadow-xs overflow-hidden"
                  >
                    {/* Semester Header */}
                    <div className="p-3 bg-muted/40 border-b border-border flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-foreground text-sm">{sem.semester}</span>
                        {sem.specialization && sem.specialization !== "All Specializations" && (
                          <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold">
                            {sem.specialization}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full bg-accent border border-primary/20 text-primary font-mono text-[10px] font-bold">
                          {totalCredits} Credits
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          ({sem.courses.length} courses)
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveAddCourseSemId(isAddingCourseThisSem ? null : sem.id);
                            setCourseForm({ code: "", title: "", credits: 3, type: "Theory" });
                          }}
                          className="min-h-9 sm:min-h-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-[11px] font-semibold text-primary transition cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add Subject</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteSemester(sem.id, sem.semester)}
                          aria-label="Delete Semester"
                          className="h-9 w-9 sm:h-auto sm:w-auto sm:p-1.5 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                          title="Delete Semester"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Inline Add Course Panel */}
                    {isAddingCourseThisSem && (
                      <div className="p-3 border-b border-border bg-primary/5 space-y-2.5 animate-in fade-in">
                        <span className="font-bold text-[11px] uppercase tracking-wider text-primary flex items-center gap-1">
                          <Sparkles className="h-3 w-3" />
                          <span>New Course Details ({sem.semester})</span>
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <input
                            type="text"
                            placeholder="Code (e.g. CS501)"
                            value={courseForm.code}
                            onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                            className="h-10 sm:h-8 px-2.5 rounded-lg border border-input bg-background font-mono text-base sm:text-xs outline-none focus:border-primary"
                          />
                          <input
                            type="text"
                            placeholder="Course Title"
                            value={courseForm.title}
                            onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                            className="sm:col-span-2 h-10 sm:h-8 px-2.5 rounded-lg border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                          />
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              inputMode="numeric"
                              min={1}
                              max={10}
                              placeholder="Credits"
                              value={courseForm.credits}
                              onChange={(e) =>
                                setCourseForm({ ...courseForm, credits: Number(e.target.value) })
                              }
                              className="w-20 sm:w-16 h-10 sm:h-8 px-2 rounded-lg border border-input bg-background font-mono text-base sm:text-xs outline-none focus:border-primary"
                              title="Credits"
                            />
                            <select
                              value={courseForm.type}
                              onChange={(e) => setCourseForm({ ...courseForm, type: e.target.value })}
                              className="flex-1 h-10 sm:h-8 px-2 rounded-lg border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                            >
                              <option value="Theory">Theory</option>
                              <option value="Practical">Practical</option>
                              <option value="Elective">Elective</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setActiveAddCourseSemId(null)}
                            className="min-h-9 sm:min-h-0 px-3 py-1 rounded-lg border border-border text-[11px] text-muted-foreground hover:bg-muted cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={addingCourse}
                            onClick={() => handleCreateCourse(sem.id)}
                            className="min-h-9 sm:min-h-0 px-3 py-1 rounded-lg bg-primary text-primary-foreground text-[11px] font-bold hover:opacity-90 inline-flex items-center gap-1 cursor-pointer"
                          >
                            {addingCourse && <Loader2 className="h-3 w-3 animate-spin" />}
                            <span>Save Subject</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Courses List */}
                    {sem.courses.length === 0 ? (
                      <div className="p-4 text-center text-muted-foreground text-[11px] italic">
                        No subjects added to this semester yet. Click &quot;Add Subject&quot; to begin.
                      </div>
                    ) : (
                      <div className="divide-y divide-border/60">
                        {sem.courses.map((course) => (
                          <div
                            key={course.id}
                            className="p-2.5 px-3 flex items-center justify-between gap-3 hover:bg-muted/20 transition"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {course.code && (
                                <span className="font-mono font-bold text-primary px-2 py-0.5 rounded bg-primary/10 border border-primary/20 text-[10px] shrink-0">
                                  {course.code}
                                </span>
                              )}
                              <div className="min-w-0">
                                <span className="font-medium text-foreground truncate block">
                                  {course.title}
                                </span>
                                {(course.lectureHours != null ||
                                  course.lectureHoursDisplay != null ||
                                  course.tutorialHours != null ||
                                  course.practicalHours != null ||
                                  course.duration) && (
                                  <span className="text-[9px] text-muted-foreground">
                                    {(course.lectureHours != null ||
                                      course.lectureHoursDisplay != null ||
                                      course.tutorialHours != null ||
                                      course.practicalHours != null) &&
                                      `L/T/P ${course.lectureHoursDisplay ?? course.lectureHours ?? "—"}/${course.tutorialHours ?? "—"}/${course.practicalHours ?? "—"}`}
                                    {course.duration && ` · ${course.duration}`}
                                  </span>
                                )}
                              </div>
                              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-muted text-[10px] text-muted-foreground shrink-0 font-medium">
                                {course.type}
                              </span>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-mono text-muted-foreground text-[11px] font-semibold">
                                {course.credits} Cr
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDeleteCourse(course.id)}
                                className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                                title="Remove Course"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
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

        {/* Modal Footer */}
        <div className="flex items-center justify-end border-t border-border pt-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-5 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 cursor-pointer shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}