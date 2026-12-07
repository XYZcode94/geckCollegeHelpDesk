"use client";

import React from "react";
import { Printer, CheckCircle2 } from "lucide-react";
import type { CourseRegistrationSlip } from "@/types/course-registration";

interface Props {
  slip: CourseRegistrationSlip;
  onDone: () => void;
}

export function PrintableCourseSlip({ slip, onDone }: Props) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="p-4 sm:p-6 bg-white border border-slate-200 rounded-2xl shadow-xs print:border-none print:shadow-none print:p-0">
        {/* Header */}
        <div className="border-b border-slate-200 pb-4 text-center">
          <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-indigo-600">
            Dean of Academic Affairs · Registry Copy
          </span>
          <h2 className="text-xl font-black text-slate-900 mt-1">
            GOVERNMENT ENGINEERING COLLEGE
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Semester Course Registration & Curriculum Enrollment Slip
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <span className="text-slate-500 font-mono">
              Slip ID: <strong className="text-slate-900">{slip.registrationId}</strong>
            </span>
            <span className="text-slate-500 font-mono">
              Session: <strong className="text-slate-900">{slip.academicYear} (Sem {slip.semester})</strong>
            </span>
            <span className="text-slate-500 font-mono">
              Date: <strong className="text-slate-900">{new Date(slip.submissionDate).toLocaleDateString()}</strong>
            </span>
          </div>
        </div>

        {/* Student Identification */}
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-b border-slate-100 text-xs">
          <div className="min-w-0">
            <span className="text-slate-400 font-medium block">Student Name</span>
            <p className="font-bold text-slate-900 break-words">{slip.studentName}</p>
          </div>
          <div className="min-w-0">
            <span className="text-slate-400 font-medium block">Roll Number</span>
            <p className="font-mono font-bold text-slate-900 break-all">{slip.rollNo}</p>
          </div>
          <div className="min-w-0">
            <span className="text-slate-400 font-medium block">Registration No</span>
            <p className="font-mono font-bold text-slate-900 break-all">{slip.regNo}</p>
          </div>
          <div className="min-w-0">
            <span className="text-slate-400 font-medium block">Department / Branch</span>
            <p className="font-semibold text-slate-800 break-words">{slip.branch || slip.department}</p>
          </div>
        </div>

        {/* Registered Course Table */}
        <div className="py-4 overflow-x-auto">
          <table className="w-full min-w-[460px] print:min-w-0 text-left border-collapse text-xs">
            <thead className="border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-2.5 px-2">Course Code</th>
                <th className="py-2.5 px-2">Course Title</th>
                <th className="py-2.5 px-2">Classification</th>
                <th className="py-2.5 px-2 text-right">Credits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {slip.subjects.map((sub) => (
                <tr key={sub.code}>
                  <td className="py-2.5 px-2 font-mono font-bold text-indigo-600">{sub.code}</td>
                  <td className="py-2.5 px-2 font-medium text-slate-800">{sub.name}</td>
                  <td className="py-2.5 px-2 text-[11px] text-slate-500">{sub.type.replace(/_/g, " ")}</td>
                  <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-900">{sub.credits.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-slate-900 font-bold">
              <tr>
                <td colSpan={3} className="py-3 px-2 text-slate-900 uppercase tracking-wider text-[11px]">
                  Total Credit Assessment Enrolled
                </td>
                <td className="py-3 px-2 text-right font-mono text-sm text-indigo-600">
                  {slip.totalCredits.toFixed(1)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Signatures Strip */}
        <div className="pt-8 sm:pt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center text-[10px] text-slate-400">
          <div>
            <div className="border-b border-slate-300 pb-1 mb-1 font-semibold text-slate-700">
              {slip.studentName}
            </div>
            <span>Student Signature</span>
          </div>
          <div>
            <div className="border-b border-slate-300 pb-1 mb-1 font-semibold text-slate-700">
              Academic Advisor
            </div>
            <span>Faculty Advisor Signature</span>
          </div>
          <div>
            <div className="border-b border-slate-300 pb-1 mb-1 font-semibold text-slate-700">
              Head of Department
            </div>
            <span>Departmental Stamp / Approval</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 print:hidden">
        <button
          type="button"
          onClick={handlePrint}
          className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          <span>Print Registration Slip</span>
        </button>
        <button
          type="button"
          onClick={onDone}
          className="min-h-11 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer shadow-xs"
        >
          <span>Complete</span>
        </button>
      </div>
    </div>
  );
}