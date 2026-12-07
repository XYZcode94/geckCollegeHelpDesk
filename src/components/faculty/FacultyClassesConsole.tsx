"use client";

import React, { useState, useTransition } from "react";
import { computeGrade } from "@/lib/academicGrading";
import {
  BookOpen,
  GraduationCap,
  Download,
  Save,
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Users,
} from "lucide-react";
import type {
  FacultyClassesResponse,
  TeachingSubject,
  StudentScoreEntry,
} from "@/types/faculty-classes";

interface Props {
  initialData: FacultyClassesResponse;
}

export function FacultyClassesConsole({ initialData }: Props) {
  const { subjects, students: initialStudents } = initialData;
  const [selectedSubject, setSelectedSubject] = useState<TeachingSubject | null>(
    subjects[0] || null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);

  // Initialize evaluation ledger entries for each student
  const [scores, setScores] = useState<Record<string, StudentScoreEntry>>(() => {
    const map: Record<string, StudentScoreEntry> = {};
    initialStudents.forEach((st) => {
      const initialGrade = computeGrade(24, 16, 42); // Default realistic baseline demo marks
      map[st.id] = {
        studentId: st.id,
        rollNo: st.rollNo,
        regNo: st.regNo,
        fullName: st.fullName,
        department: st.department,
        currentSemester: st.currentSemester,
        internalMarks: 24,
        midTermMarks: 16,
        endSemMarks: 42,
        totalMarks: initialGrade.total,
        gradeLetter: initialGrade.gradeLetter,
        gradePoint: initialGrade.gradePoint,
        isLocked: false,
      };
    });
    return map;
  });

  // Filter students enrolled for the subject's semester
  const enrolledStudents = initialStudents.filter((st) =>
    selectedSubject ? st.currentSemester === selectedSubject.semester : true
  );

  const filteredStudents = enrolledStudents.filter((st) => {
    const q = searchQuery.toLowerCase();
    return (
      st.fullName.toLowerCase().includes(q) ||
      st.rollNo.toLowerCase().includes(q) ||
      st.regNo.toLowerCase().includes(q)
    );
  });

  const handleScoreChange = (
    studentId: string,
    field: "internalMarks" | "midTermMarks" | "endSemMarks",
    rawVal: string
  ) => {
    const val = parseFloat(rawVal) || 0;
    setScores((prev) => {
      const current = prev[studentId];
      if (!current || current.isLocked) return prev;

      const updated = { ...current, [field]: val };
      const computed = computeGrade(
        field === "internalMarks" ? val : updated.internalMarks,
        field === "midTermMarks" ? val : updated.midTermMarks,
        field === "endSemMarks" ? val : updated.endSemMarks
      );

      return {
        ...prev,
        [studentId]: {
          ...updated,
          totalMarks: computed.total,
          gradeLetter: computed.gradeLetter,
          gradePoint: computed.gradePoint,
        },
      };
    });
  };

  const handleToggleLock = (studentId: string) => {
    setScores((prev) => {
      const current = prev[studentId];
      if (!current) return prev;
      return {
        ...prev,
        [studentId]: { ...current, isLocked: !current.isLocked },
      };
    });
  };

  const handleSaveGrades = async () => {
    setIsSaving(true);
    setSaveSuccessMessage(null);

    // Mock network dispatch simulating persistence
    await new Promise((res) => setTimeout(res, 600));

    setIsSaving(false);
    setSaveSuccessMessage("Grades & semester assessment committed successfully.");
    setTimeout(() => setSaveSuccessMessage(null), 3000);
  };

  // Class analytics computed in real-time
  const totalStudentsCount = filteredStudents.length;
  const passedStudentsCount = filteredStudents.filter((st) => {
    const sc = scores[st.id];
    return sc && sc.gradeLetter !== "F";
  }).length;
  const passPercentage =
    totalStudentsCount > 0
      ? Math.round((passedStudentsCount / totalStudentsCount) * 100)
      : 0;

  const averageScore =
    totalStudentsCount > 0
      ? (
          filteredStudents.reduce((acc, st) => acc + (scores[st.id]?.totalMarks || 0), 0) /
          totalStudentsCount
        ).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="p-4 sm:p-6 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="min-w-0">
          <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-400 font-bold">
            Academic Faculty Portal
          </span>
          <h2 className="text-lg sm:text-xl font-black tracking-tight">Course Roster & Evaluation Desk</h2>
          <p className="text-xs text-slate-300 mt-1">
            Institutional grading, mid-term evaluations, and end-term mark sheet validation
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={handleSaveGrades}
            disabled={isSaving}
            className="w-full sm:w-auto min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <span>Saving...</span>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Commit Grades</span>
              </>
            )}
          </button>
        </div>
      </div>

      {saveSuccessMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{saveSuccessMessage}</span>
        </div>
      )}

      {/* Teaching Subject Selector & KPI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Subject Picker */}
        <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Select Teaching Subject
          </label>
          <div className="relative">
            <select
              value={selectedSubject?.id || ""}
              onChange={(e) => {
                const sub = subjects.find((s) => s.id === e.target.value) || null;
                setSelectedSubject(sub);
              }}
              className="w-full h-11 px-3 rounded-xl border border-slate-300 text-base sm:text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code}) · Sem {s.semester}
                </option>
              ))}
            </select>
          </div>
          {selectedSubject && (
            <p className="text-[11px] font-mono text-indigo-600 font-semibold pt-1">
              Curriculum Semester: {selectedSubject.semester} · 4.0 Credit Hours
            </p>
          )}
        </div>

        {/* Enrollment Count */}
        <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-2xl shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Active Enrolled Students
            </span>
            <p className="text-2xl font-black text-slate-900">{totalStudentsCount}</p>
          </div>
        </div>

        {/* Class Metrics */}
        <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-2xl shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Pass Rate & Class Average
            </span>
            <p className="text-2xl font-black text-slate-900">
              {passPercentage}% <span className="text-xs text-slate-400 font-normal">({averageScore}/100)</span>
            </p>
          </div>
        </div>
      </div>

      {/* Roster & Grade Input Matrix */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student name or roll number..."
              className="w-full h-11 sm:h-10 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="text-[11px] text-slate-500 font-semibold">
            Marks Scheme: <strong>Internal (30)</strong> + <strong>Mid-term (20)</strong> + <strong>End-term (50)</strong> = <strong>100</strong>
          </div>
        </div>

        {/* Mobile Grade Entry Cards */}
        <div className="md:hidden space-y-3">
          {filteredStudents.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-400 shadow-xs">
              No students enrolled in Semester {selectedSubject?.semester || 1}.
            </div>
          ) : (
            filteredStudents.map((st) => {
              const sc = scores[st.id] || {
                internalMarks: 0,
                midTermMarks: 0,
                endSemMarks: 0,
                totalMarks: 0,
                gradeLetter: "F",
                gradePoint: 0,
                isLocked: false,
              };

              return (
                <div
                  key={st.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 break-words">{st.fullName}</div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {st.rollNo} · {st.department}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 inline-block px-2.5 py-0.5 rounded text-[11px] font-extrabold font-mono border ${
                        sc.gradeLetter === "O"
                          ? "bg-purple-50 text-purple-700 border-purple-200"
                          : sc.gradeLetter === "A+" || sc.gradeLetter === "A"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : sc.gradeLetter === "F"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : "bg-blue-50 text-blue-700 border-blue-200"
                      }`}
                    >
                      {sc.gradeLetter} ({sc.gradePoint.toFixed(1)})
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Internal (30)
                      </label>
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max="30"
                        disabled={sc.isLocked}
                        value={sc.internalMarks}
                        onChange={(e) =>
                          handleScoreChange(st.id, "internalMarks", e.target.value)
                        }
                        className="w-full h-10 px-2 rounded-lg border border-slate-300 font-mono font-bold text-base sm:text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Mid-term (20)
                      </label>
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max="20"
                        disabled={sc.isLocked}
                        value={sc.midTermMarks}
                        onChange={(e) =>
                          handleScoreChange(st.id, "midTermMarks", e.target.value)
                        }
                        className="w-full h-10 px-2 rounded-lg border border-slate-300 font-mono font-bold text-base sm:text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        End-term (50)
                      </label>
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max="50"
                        disabled={sc.isLocked}
                        value={sc.endSemMarks}
                        onChange={(e) =>
                          handleScoreChange(st.id, "endSemMarks", e.target.value)
                        }
                        className="w-full h-10 px-2 rounded-lg border border-slate-300 font-mono font-bold text-base sm:text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400"
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-slate-900">
                      Total: {sc.totalMarks.toFixed(1)} / 100
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleLock(st.id)}
                      className={`min-h-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        sc.isLocked
                          ? "border-amber-200 bg-amber-50 text-amber-700"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {sc.isLocked ? (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          <span>Locked</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="h-3.5 w-3.5" />
                          <span>Editable</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Student Identification</th>
                  <th className="py-3.5 px-3 w-28">Internal (30)</th>
                  <th className="py-3.5 px-3 w-28">Mid-term (20)</th>
                  <th className="py-3.5 px-3 w-28">End-term (50)</th>
                  <th className="py-3.5 px-3">Total Score</th>
                  <th className="py-3.5 px-3">Grade</th>
                  <th className="py-3.5 px-4 text-right">Lock / Freeze</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No students enrolled in Semester {selectedSubject?.semester || 1}.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((st) => {
                    const sc = scores[st.id] || {
                      internalMarks: 0,
                      midTermMarks: 0,
                      endSemMarks: 0,
                      totalMarks: 0,
                      gradeLetter: "F",
                      gradePoint: 0,
                      isLocked: false,
                    };

                    return (
                      <tr key={st.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{st.fullName}</div>
                          <div className="text-[11px] font-mono text-slate-500">
                            {st.rollNo} · {st.department}
                          </div>
                        </td>

                        {/* Internal Marks Input */}
                        <td className="py-3.5 px-3">
                          <input
                            type="number"
                            min="0"
                            max="30"
                            disabled={sc.isLocked}
                            value={sc.internalMarks}
                            onChange={(e) =>
                              handleScoreChange(st.id, "internalMarks", e.target.value)
                            }
                            className="w-20 h-9 px-2 rounded-lg border border-slate-300 font-mono font-bold text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400"
                          />
                        </td>

                        {/* Mid-term Marks Input */}
                        <td className="py-3.5 px-3">
                          <input
                            type="number"
                            min="0"
                            max="20"
                            disabled={sc.isLocked}
                            value={sc.midTermMarks}
                            onChange={(e) =>
                              handleScoreChange(st.id, "midTermMarks", e.target.value)
                            }
                            className="w-20 h-9 px-2 rounded-lg border border-slate-300 font-mono font-bold text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400"
                          />
                        </td>

                        {/* End-term Marks Input */}
                        <td className="py-3.5 px-3">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            disabled={sc.isLocked}
                            value={sc.endSemMarks}
                            onChange={(e) =>
                              handleScoreChange(st.id, "endSemMarks", e.target.value)
                            }
                            className="w-20 h-9 px-2 rounded-lg border border-slate-300 font-mono font-bold text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400"
                          />
                        </td>

                        {/* Total Score */}
                        <td className="py-3.5 px-3 font-mono font-bold text-slate-900">
                          {sc.totalMarks.toFixed(1)} / 100
                        </td>

                        {/* Computed Grade Badge */}
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-extrabold font-mono border ${
                              sc.gradeLetter === "O"
                                ? "bg-purple-50 text-purple-700 border-purple-200"
                                : sc.gradeLetter === "A+" || sc.gradeLetter === "A"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : sc.gradeLetter === "F"
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : "bg-blue-50 text-blue-700 border-blue-200"
                            }`}
                          >
                            {sc.gradeLetter} ({sc.gradePoint.toFixed(1)})
                          </span>
                        </td>

                        {/* Lock / Unlock Control */}
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleLock(st.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition cursor-pointer ${
                              sc.isLocked
                                ? "border-amber-200 bg-amber-50 text-amber-700"
                                : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {sc.isLocked ? (
                              <>
                                <Lock className="h-3 w-3" />
                                <span>Locked</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="h-3 w-3" />
                                <span>Editable</span>
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}