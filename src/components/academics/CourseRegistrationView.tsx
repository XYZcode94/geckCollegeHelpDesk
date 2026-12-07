"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import { PrintableCourseSlip } from "@/components/academics/PrintableCourseSlip";
import {
  BookOpen,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  Clock,
  Check,
  Plus,
  Minus,
  Sparkles,
  Layers,
  FileCheck,
} from "lucide-react";
import type {
  AvailableSubject,
  EnrollmentState,
  CourseRegistrationSlip,
} from "@/types/course-registration";

interface Props {
  student: {
    fullName: string;
    rollNo: string;
    regNo: string;
    department: string;
    branch: string;
    currentSemester: number;
    academicYear: string;
  };
  subjects: AvailableSubject[];
  config: EnrollmentState;
}

export function CourseRegistrationView({ student, subjects, config }: Props) {
  // Pre-select mandatory Program Core & Laboratory courses by default
  const defaultSelected = subjects
    .filter((s) => s.type === "PROGRAM_CORE" || s.type === "LABORATORY")
    .map((s) => s.id);

  const [selectedIds, setSelectedIds] = useState<string[]>(
    config.selectedSubjectIds.length > 0 ? config.selectedSubjectIds : defaultSelected
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedSlip, setGeneratedSlip] = useState<CourseRegistrationSlip | null>(null);

  // Compute total credits dynamically
  const totalCredits = subjects
    .filter((s) => selectedIds.includes(s.id))
    .reduce((sum, s) => sum + s.credits, 0);

  const isBelowMin = totalCredits < config.minCredits;
  const isAboveMax = totalCredits > config.maxCredits;
  const isCreditValid = !isBelowMin && !isAboveMax;

  // Toggle elective selections
  const handleToggleSubject = (subject: AvailableSubject) => {
    // Mandatory cores cannot be toggled off
    if (subject.type === "PROGRAM_CORE" || subject.type === "LABORATORY") {
      return;
    }

    setError(null);

    if (selectedIds.includes(subject.id)) {
      setSelectedIds((prev) => prev.filter((id) => id !== subject.id));
    } else {
      // Check elective group conflict (e.g. only one PE-I allowed)
      if (subject.electiveGroup) {
        const conflictingSelected = subjects.find(
          (s) =>
            selectedIds.includes(s.id) &&
            s.electiveGroup === subject.electiveGroup &&
            s.id !== subject.id
        );
        if (conflictingSelected) {
          setError(
            `You can only choose one course from basket "${subject.electiveGroup}". De-select ${conflictingSelected.code} first.`
          );
          return;
        }
      }

      if (totalCredits + subject.credits > config.maxCredits) {
        setError(`Exceeds maximum allowable semester credits limit of ${config.maxCredits}.`);
        return;
      }

      setSelectedIds((prev) => [...prev, subject.id]);
    }
  };

  const handleConfirmRegistration = async () => {
    if (!isCreditValid) {
      setError(`Enrolled credits (${totalCredits}) must fall between ${config.minCredits} and ${config.maxCredits}.`);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetcher<{
        success: boolean;
        message: string;
        slip: CourseRegistrationSlip;
      }>("/api/student/academics/enroll", {
        method: "POST",
        body: JSON.stringify({
          semester: student.currentSemester,
          academicYear: student.academicYear,
          subjectIds: selectedIds,
        }),
      });

      setGeneratedSlip(res.slip);
    } catch (err: any) {
      setError(err.message || "Failed to commit semester course registration.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (generatedSlip) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <PrintableCourseSlip slip={generatedSlip} onDone={() => window.location.reload()} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="p-4 sm:p-6 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="min-w-0">
          <span className="text-[10px] font-mono tracking-widest text-indigo-400 uppercase font-bold">
            Curriculum Enrollment Portal
          </span>
          <h2 className="text-lg sm:text-xl font-black tracking-tight break-words">
            Semester {student.currentSemester} Course Registration
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5 break-words">
            {student.fullName} ({student.rollNo}) · {student.department} · {student.academicYear}
          </p>
        </div>

        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs shrink-0">
          <Clock className="h-4 w-4 text-amber-400 shrink-0" />
          <span className="text-slate-300">
            Deadline: <strong>{new Date(config.registrationDeadline).toLocaleDateString()}</strong>
          </span>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {/* Credit Gauge & Threshold Metrics */}
      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Semester Credit Load Meter
            </h3>
            <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
              <span className={`text-2xl sm:text-3xl font-black font-mono ${isCreditValid ? "text-indigo-600" : "text-rose-600"}`}>
                {totalCredits.toFixed(1)}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                / {config.maxCredits} Max Limit (Min Required: {config.minCredits})
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                isCreditValid
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-rose-50 text-rose-700 border-rose-200"
              }`}
            >
              {isBelowMin ? "Under Minimum Required" : isAboveMax ? "Exceeds Maximum Cap" : "Eligible Credit Range"}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              isAboveMax ? "bg-rose-600" : isBelowMin ? "bg-amber-500" : "bg-indigo-600"
            }`}
            style={{ width: `${Math.min(100, (totalCredits / config.maxCredits) * 100)}%` }}
          />
        </div>
      </div>

      {/* Course Selection Matrix */}
      <div className="space-y-6">
        {/* Core & Lab Courses (Pre-Enrolled) */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-indigo-600 shrink-0" />
              <span>Mandatory Core & Laboratory Units</span>
            </h3>
            <span className="text-xs text-slate-400 font-medium">Auto-Enrolled (Non-Drop)</span>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-2.5">
            {subjects
              .filter((s) => s.type === "PROGRAM_CORE" || s.type === "LABORATORY")
              .map((sub) => (
                <div
                  key={sub.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono font-bold text-indigo-600">{sub.code}</span>
                    <span className="font-mono font-bold text-slate-900 shrink-0">
                      {sub.credits.toFixed(1)} Cr
                    </span>
                  </div>
                  <p className="font-semibold text-slate-900">{sub.name}</p>
                  <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {sub.type.replace(/_/g, " ")}
                  </span>
                </div>
              ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left border-collapse text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Course Title</th>
                    <th className="py-3 px-4">Classification</th>
                    <th className="py-3 px-4 text-right">Credits</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subjects
                    .filter((s) => s.type === "PROGRAM_CORE" || s.type === "LABORATORY")
                    .map((sub) => (
                      <tr key={sub.id} className="bg-slate-50/40">
                        <td className="py-3 px-4 font-mono font-bold text-indigo-600">{sub.code}</td>
                        <td className="py-3 px-4 font-semibold text-slate-900">{sub.name}</td>
                        <td className="py-3 px-4">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {sub.type.replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                          {sub.credits.toFixed(1)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Elective Course Selection Baskets */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
              <span>Departmental & Open Elective Baskets</span>
            </h3>
            <span className="text-xs text-slate-500 font-medium">Select Desired Specializations</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {subjects
              .filter((s) => s.type === "PROGRAM_ELECTIVE" || s.type === "OPEN_ELECTIVE")
              .map((sub) => {
                const isSelected = selectedIds.includes(sub.id);

                return (
                  <div
                    key={sub.id}
                    onClick={() => handleToggleSubject(sub)}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                      isSelected
                        ? "border-indigo-600 bg-indigo-50/40 shadow-xs ring-1 ring-indigo-600"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase text-indigo-600">
                          {sub.code} {sub.electiveGroup && `· ${sub.electiveGroup}`}
                        </span>
                        <span className="font-mono text-xs font-black text-slate-900">
                          {sub.credits.toFixed(1)} Credits
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">{sub.name}</h4>
                      {sub.syllabusSnippet && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                          {sub.syllabusSnippet}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-slate-400">
                        {sub.type.replace(/_/g, " ")}
                      </span>
                      <div
                        className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-lg transition ${
                          isSelected
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Enrolled</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            <span>Select Course</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      </div>

      {/* Submission Action Bar */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-slate-900">Ready to Finalize Registration?</p>
          <p className="text-xs text-slate-500">
            Selected <strong>{selectedIds.length} subjects</strong> totaling{" "}
            <strong>{totalCredits.toFixed(1)} credit units</strong>.
          </p>
        </div>

        <button
          type="button"
          disabled={isSubmitting || !isCreditValid}
          onClick={handleConfirmRegistration}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
        >
          {isSubmitting ? (
            <span>Authorizing Enrollment...</span>
          ) : (
            <>
              <FileCheck className="h-4 w-4" />
              <span>Confirm & Generate Course Slip</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}