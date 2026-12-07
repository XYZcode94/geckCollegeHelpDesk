"use client";

import React, { useState } from "react";
import Link from "next/link";
import { fetcher } from "@/lib/api-client";
import {
  User,
  Phone,
  Home,
  ShieldAlert,
  Save,
  CheckCircle2,
  AlertCircle,
  Building,
  HeartPulse,
  Mail,
  GraduationCap,
  ExternalLink,
  Lock,
} from "lucide-react";
import type {
  StudentProfileData,
  StudentRecentComplaint,
} from "@/types/student-profile";

interface Props {
  initialStudent: StudentProfileData;
  initialComplaints: StudentRecentComplaint[];
  totalComplaints: number;
}

export function StudentProfileConsole({
  initialStudent,
  initialComplaints,
  totalComplaints,
}: Props) {
  const [student, setStudent] = useState<StudentProfileData>(initialStudent);
  const [complaints] = useState<StudentRecentComplaint[]>(initialComplaints);

  // Form states for editable fields
  const [phone, setPhone] = useState(student.phone || "");
  const [profileImage, setProfileImage] = useState(student.profileImage || "");
  const [residenceType, setResidenceType] = useState(student.residenceType);
  const [hostelName, setHostelName] = useState(student.hostelName || "");
  const [roomNumber, setRoomNumber] = useState(student.roomNumber || "");
  const [currentAddress, setCurrentAddress] = useState(student.currentAddress || "");
  const [permanentAddress, setPermanentAddress] = useState(student.permanentAddress || "");
  const [guardianName, setGuardianName] = useState(student.guardianName || "");
  const [guardianPhone, setGuardianPhone] = useState(student.guardianPhone || "");
  const [bloodGroup, setBloodGroup] = useState(student.bloodGroup || "");
  const [medicalIssues, setMedicalIssues] = useState(student.medicalIssues || "");
  const [emergencyContact, setEmergencyContact] = useState(student.emergencyContact || "");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const response = await fetcher<{
        success: boolean;
        message: string;
        student: StudentProfileData;
      }>("/api/auth/student/profile", {
        method: "PUT",
        body: JSON.stringify({
          phone: phone.trim() || null,
          profileImage: profileImage.trim() || null,
          residenceType,
          hostelName: residenceType === "HOSTELLER" ? hostelName.trim() || null : null,
          roomNumber: residenceType === "HOSTELLER" ? roomNumber.trim() || null : null,
          currentAddress: currentAddress.trim() || null,
          permanentAddress: permanentAddress.trim() || null,
          guardianName: guardianName.trim() || null,
          guardianPhone: guardianPhone.trim() || null,
          bloodGroup: bloodGroup.trim() || null,
          medicalIssues: medicalIssues.trim() || null,
          emergencyContact: emergencyContact.trim() || null,
        }),
      });

      setStudent((prev) => ({ ...prev, ...response.student }));
      setStatusMessage({
        type: "success",
        text: "Your profile records have been updated successfully.",
      });

      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to update profile records.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="p-4 sm:p-6 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
            {profileImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profileImage}
                alt={student.fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-7 w-7 sm:h-8 sm:w-8 text-slate-400" />
            )}
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-mono tracking-widest text-indigo-400 uppercase font-bold">
              Student Self-Service
            </span>
            <h2 className="text-lg sm:text-xl font-black tracking-tight break-words">{student.fullName}</h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5 break-all">
              Roll No: {student.rollNo} · Reg No: {student.regNo}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Link
            href="/student/grievances/track"
            className="w-full sm:w-auto min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition"
          >
            <span>Track Grievances ({totalComplaints})</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-xl text-xs font-medium border flex items-center gap-2 ${
            statusMessage.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Read-Only Academic Registry Card */}
      <section className="p-4 sm:p-6 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-slate-800">
            <GraduationCap className="h-5 w-5 text-indigo-600" />
            <h3 className="text-sm font-extrabold">Academic Registry Records</h3>
          </div>
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <Lock className="h-3 w-3" /> Registrar Certified (Read-only)
          </span>
        </div>

        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 font-semibold block text-[10px] uppercase">
              Department
            </span>
            <p className="font-bold text-slate-900 mt-0.5">{student.department}</p>
          </div>
          <div>
            <span className="text-slate-400 font-semibold block text-[10px] uppercase">
              Specialized Branch
            </span>
            <p className="font-bold text-slate-900 mt-0.5">{student.branch}</p>
          </div>
          <div>
            <span className="text-slate-400 font-semibold block text-[10px] uppercase">
              Semester / Year
            </span>
            <p className="font-bold text-slate-900 mt-0.5">
              Semester {student.currentSemester} ({student.academicYear})
            </p>
          </div>
          <div>
            <span className="text-slate-400 font-semibold block text-[10px] uppercase">
              Admission Category
            </span>
            <p className="font-bold text-slate-900 mt-0.5">
              {student.admissionType.replace(/_/g, " ")} ({student.admissionYear})
            </p>
          </div>
        </div>
      </section>

      {/* Profile Mutation Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Contact & Residential Details */}
        <section className="p-4 sm:p-6 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-slate-800 border-b border-slate-100 pb-3">
            <Phone className="h-5 w-5 text-amber-600" />
            <h3 className="text-sm font-extrabold">Contact & Residential Details</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Primary Phone
              </label>
              <input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 XXXXXXXXXX"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Institutional Email
              </label>
              <input
                type="email"
                disabled
                value={student.email}
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-base sm:text-xs font-mono text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Avatar / Profile Image URL
              </label>
              <input
                type="url"
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
                placeholder="https://..."
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Residence Type Selector */}
          <div className="pt-2">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Campus Residence Status
            </label>
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
              <label
                className={`flex-1 min-h-11 p-3.5 rounded-xl border flex items-center gap-2.5 cursor-pointer text-xs font-bold transition ${
                  residenceType === "DAY_SCHOLAR"
                    ? "border-indigo-600 bg-indigo-50/50 text-indigo-900"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="residenceType"
                  value="DAY_SCHOLAR"
                  checked={residenceType === "DAY_SCHOLAR"}
                  onChange={() => setResidenceType("DAY_SCHOLAR")}
                  className="hidden"
                />
                <Home className="h-4 w-4" />
                <span>Day Scholar</span>
              </label>

              <label
                className={`flex-1 min-h-11 p-3.5 rounded-xl border flex items-center gap-2.5 cursor-pointer text-xs font-bold transition ${
                  residenceType === "HOSTELLER"
                    ? "border-indigo-600 bg-indigo-50/50 text-indigo-900"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="residenceType"
                  value="HOSTELLER"
                  checked={residenceType === "HOSTELLER"}
                  onChange={() => setResidenceType("HOSTELLER")}
                  className="hidden"
                />
                <Building className="h-4 w-4" />
                <span>Campus Hosteller</span>
              </label>
            </div>
          </div>

          {/* Hosteller Fields (Conditional) */}
          {residenceType === "HOSTELLER" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs animate-in fade-in">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Hostel Block Name
                </label>
                <input
                  type="text"
                  value={hostelName}
                  onChange={(e) => setHostelName(e.target.value)}
                  placeholder="e.g. Boys Hostel 1"
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs font-medium text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Allotted Room Number
                </label>
                <input
                  type="text"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="e.g. B-204"
                  className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs font-mono text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          {/* Addresses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Current Local Address
              </label>
              <textarea
                rows={2}
                value={currentAddress}
                onChange={(e) => setCurrentAddress(e.target.value)}
                placeholder="Local or hostel address..."
                className="w-full p-3 rounded-xl border border-slate-300 text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Permanent Address
              </label>
              <textarea
                rows={2}
                value={permanentAddress}
                onChange={(e) => setPermanentAddress(e.target.value)}
                placeholder="Permanent family address..."
                className="w-full p-3 rounded-xl border border-slate-300 text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </section>

        {/* Guardian & Emergency Medical Records */}
        <section className="p-4 sm:p-6 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-slate-800 border-b border-slate-100 pb-3">
            <HeartPulse className="h-5 w-5 text-rose-600" />
            <h3 className="text-sm font-extrabold">Guardian & Emergency Information</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Guardian Full Name
              </label>
              <input
                type="text"
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                placeholder="Parent/Guardian Name"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Guardian Phone
              </label>
              <input
                type="tel"
                inputMode="numeric"
                value={guardianPhone}
                onChange={(e) => setGuardianPhone(e.target.value)}
                placeholder="10-digit phone"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-rose-600 mb-1">
                Priority SOS Contact *
              </label>
              <input
                type="tel"
                inputMode="numeric"
                required
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="Immediate emergency contact"
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-rose-300 bg-rose-50/20 text-base sm:text-xs font-mono text-rose-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Blood Group
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Unknown / Select</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Medical Conditions / Allergies
              </label>
              <input
                type="text"
                value={medicalIssues}
                onChange={(e) => setMedicalIssues(e.target.value)}
                placeholder="List any chronic ailments, asthma, or drug allergies..."
                className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </section>

        {/* Submit Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Persisting Updates...</span>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Profile Changes</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Recent Filed Grievances Overview */}
      <section className="p-6 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-slate-800">
            <ShieldAlert className="h-5 w-5 text-indigo-600" />
            <h3 className="text-sm font-extrabold">Recent Grievances Filed</h3>
          </div>
          <Link
            href="/student/grievances/new"
            className="text-xs text-indigo-600 font-bold hover:underline"
          >
            + File New Grievance
          </Link>
        </div>

        {complaints.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            No grievance tickets currently on file for this account.
          </p>
        ) : (
          <div className="space-y-2.5">
            {complaints.map((c) => (
              <div
                key={c.id}
                className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-indigo-600">
                    {c.ticketNumber}
                  </span>
                  <span className="text-slate-600 font-medium ml-2">{c.category}</span>
                  {c.context && (
                    <span className="text-slate-400 text-[11px] block">{c.context}</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      c.urgency === "CRITICAL"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {c.urgency}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border border-slate-300 bg-white text-slate-800">
                    {c.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}