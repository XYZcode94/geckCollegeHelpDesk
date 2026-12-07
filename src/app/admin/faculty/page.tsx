"use client";

import React, { useState, useEffect } from "react";
import { Plus, Edit, Trash2, Shield, UserCheck, Building } from "lucide-react";

export default function AdminFacultyManager() {
  const [facultyList, setFacultyList] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingFaculty, setEditingFaculty] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    id: "",
    fullName: "",
    email: "",
    designation: "Assistant Professor",
    departmentId: "",
    bio: "",
    phone: "",
    office: "",
    qualifications: "Ph.D., M.Tech, B.Tech",
    researchInterests: "Algorithms, Distributed Systems",
    publicationsCount: 10,
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const res = await fetch("/api/admin/faculty-list"); // or direct prisma fetch via Server Action
      // For simplicity in client component, assume we fetch data or manage state
      setLoading(false);
    } catch (e) {
      setLoading(false);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        qualifications: formData.qualifications.split(",").map((s) => s.trim()),
        researchInterests: formData.researchInterests.split(",").map((s) => s.trim()),
      }),
    });
    const result = await res.json().catch(() => null);

    if (res.ok) {
      const initialCredentials = result?.initialPassword
        ? `\n\nEmployee ID: ${result.faculty.employeeId}\nTemporary password: ${result.initialPassword}\nThe faculty member must change this password after signing in.`
        : "";
      alert(`Faculty details saved successfully.${initialCredentials}`);
      setIsModalOpen(false);
      setEditingFaculty(null);
      window.location.reload();
    } else {
      alert(result?.error || "Failed to save record.");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary font-mono">
            <Shield className="h-3 w-3" /> Webmaster Control Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">Faculty &amp; Staff Management</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Add, modify, or update departmental faculty profiles stored in PostgreSQL.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({
              id: "",
              fullName: "",
              email: "",
              designation: "Assistant Professor",
              departmentId: "",
              bio: "",
              phone: "",
              office: "",
              qualifications: "Ph.D., M.Tech, B.Tech",
              researchInterests: "Core Engineering",
              publicationsCount: 10,
            });
            setIsModalOpen(true);
          }}
          className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Faculty</span>
        </button>
      </div>

      {/* Faculty Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">
          <div className="w-full max-w-xl max-h-[90dvh] overflow-y-auto overscroll-contain rounded-3xl bg-card border border-border p-5 sm:p-8 shadow-2xl space-y-6">
            <h2 className="text-lg font-bold">
              {formData.id ? "Edit Faculty Profile" : "Register New Faculty Member"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full min-h-11 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                  placeholder="Dr. John Doe"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1">Official Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full min-h-11 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                    placeholder="john.doe@geckishanganj.ac.in"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Designation</label>
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full min-h-11 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                    placeholder="Assistant Professor"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Department ID (UUID or Code)</label>
                <input
                  type="text"
                  required
                  value={formData.departmentId}
                  onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                  className="w-full min-h-11 rounded-xl border border-border bg-background p-3 text-base sm:text-xs font-mono"
                  placeholder="Paste Department UUID or Code"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Biography &amp; Overview</label>
                <textarea
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                  placeholder="Write professional biography..."
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-11 sm:min-h-9 rounded-xl px-4 py-2 bg-muted text-muted-foreground hover:text-foreground font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-11 sm:min-h-9 rounded-xl px-5 py-2 bg-primary text-primary-foreground font-bold shadow-xs hover:opacity-90 cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}