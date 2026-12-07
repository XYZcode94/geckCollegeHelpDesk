"use client";

import React, { useState, useEffect } from "react";
import { Plus, Edit, Shield, Search, Filter, Building } from "lucide-react";

export default function WebmasterFacultyPage() {
  const [facultyList, setFacultyList] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("ALL");
  const [selectedRole, setSelectedRole] = useState("ALL");

  const [formData, setFormData] = useState({
    id: "",
    fullName: "",
    email: "",
    designation: "Assistant Professor",
    departmentId: "",
    phone: "",
    office: "",
    role: "FACULTY",
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const res = await fetch("/api/admin/faculty-list");
      if (res.ok) {
        const data = await res.json();
        setFacultyList(data.faculty || []);
        setDepartments(data.departments || []); // Loads all departments from backend

        // Extract unique roles/categories dynamically
        const rolesSet = new Set<string>();
        data.faculty?.forEach((f: any) => {
          if (f.role) rolesSet.add(f.role);
        });
        setRoles(Array.from(rolesSet));
      }
    } catch (err) {
      console.error("Failed to load records:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    const result = await res.json().catch(() => null);

    if (res.ok) {
      const initialCredentials = result?.initialPassword
        ? `\n\nEmployee ID: ${result.faculty.employeeId}\nTemporary password: ${result.initialPassword}\nThe faculty member must change this password after signing in.`
        : "";
      alert(`Staff/Faculty profile saved successfully.${initialCredentials}`);
      setIsModalOpen(false);
      fetchData();
    } else {
      alert(result?.error || "Failed to save record.");
    }
  };

  const filteredFaculty = facultyList.filter((member) => {
    const matchesSearch = 
      member.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.designation?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDept = 
      selectedDept === "ALL" || member.primaryDepartmentId === selectedDept;

    const matchesRole = 
      selectedRole === "ALL" || member.role === selectedRole;

    return matchesSearch && matchesDept && matchesRole;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto space-y-6 sm:space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary font-mono">
            <Shield className="h-3 w-3" /> Webmaster Control Center
          </span>
          <h1 className="text-xl sm:text-3xl font-black mt-1">College Directory &amp; Staff Roster</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage all institutional members across all 7 college departments, labs, and facilities.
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
              phone: "",
              office: "",
              role: "FACULTY",
            });
            setIsModalOpen(true);
          }}
          className="w-full sm:w-auto min-h-11 sm:min-h-0 justify-center inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 cursor-pointer self-start md:self-auto shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Member Profile</span>
        </button>
      </div>

      {/* ── Dynamic Search & Multi-Filter Bar ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 bg-card border border-border p-3.5 sm:p-4 rounded-2xl shadow-xs">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, email, role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-base sm:text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Complete Database Departments Dropdown */}
        <div className="flex items-center gap-2 w-full">
          <Building className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background px-3 py-2.5 text-base sm:text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            <option value="ALL">All Departments ({departments.length})</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name} ({dept.code})
              </option>
            ))}
          </select>
        </div>

        {/* Dynamic Role / Category Filter Dropdown */}
        <div className="flex items-center gap-2 w-full">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background px-3 py-2.5 text-base sm:text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer uppercase font-mono"
          >
            <option value="ALL">All Roles / Categories</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Roster Grid View ── */}
      {loading ? (
        <div className="text-xs text-muted-foreground py-16 text-center">Loading college roster records...</div>
      ) : filteredFaculty.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFaculty.map((member) => (
            <div key={member.id} className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                    {member.designation}
                  </span>
                  <span className="text-[10px] font-mono bg-primary/10 text-primary px-2 py-0.5 rounded font-bold">
                    {member.role || "STAFF"}
                  </span>
                </div>
                <h3 className="text-base font-bold text-foreground">{member.fullName}</h3>
                <p className="text-xs font-mono text-muted-foreground truncate">{member.email}</p>
                {member.primaryDepartment && (
                  <p className="text-[11px] text-muted-foreground flex items-center gap-1 pt-1">
                    <Building className="h-3 w-3 text-primary shrink-0" />
                    <span className="truncate">{member.primaryDepartment.name}</span>
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                <span className="text-muted-foreground font-mono text-[11px]">{member.phone || "No phone listed"}</span>
                <button
                  onClick={() => {
                    setFormData({
                      id: member.id,
                      fullName: member.fullName,
                      email: member.email,
                      designation: member.designation,
                      departmentId: member.primaryDepartmentId || "",
                      phone: member.phone || "",
                      office: member.office || "",
                      role: member.role || "FACULTY",
                    });
                    setIsModalOpen(true);
                  }}
                  className="font-bold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit className="h-3.5 w-3.5" /> Edit Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-xs text-muted-foreground space-y-2">
          <p>No members match your current filter criteria.</p>
          <button
            onClick={() => { setSearchQuery(""); setSelectedDept("ALL"); setSelectedRole("ALL"); }}
            className="text-primary font-bold hover:underline cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* ── Edit/Create Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">
          <div className="w-full max-w-xl max-h-[90dvh] overflow-y-auto overscroll-contain rounded-3xl bg-card border border-border p-5 sm:p-8 shadow-2xl space-y-6">
            <h2 className="text-lg font-bold">
              {formData.id ? "Edit Member Profile" : "Register New College Personnel"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                  placeholder="Dr. John Doe / Warden Name"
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
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                    placeholder="official.email@geckishanganj.ac.in"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Designation / Title</label>
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs"
                    placeholder="Assistant Professor / Hostel Warden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1">Assigned Department</label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs cursor-pointer"
                    required
                  >
                    <option value="">Select Department...</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1">System Role / Category</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full min-h-11 sm:min-h-0 rounded-xl border border-border bg-background p-3 text-base sm:text-xs uppercase font-mono cursor-pointer"
                  >
                    <option value="FACULTY">Faculty</option>
                    <option value="HOD">HOD</option>
                    <option value="WARDEN">Hostel Warden</option>
                    <option value="MESS_INCHARGE">Mess Incharge</option>
                    <option value="LAB_ASSISTANT">Lab Assistant</option>
                    <option value="GUARD">Security Guard</option>
                    <option value="STAFF">Administrative Staff</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 rounded-xl px-4 py-2 bg-muted text-muted-foreground hover:text-foreground font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 rounded-xl px-5 py-2 bg-primary text-primary-foreground font-bold shadow-xs hover:opacity-90 cursor-pointer"
                >
                  Save Member Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}