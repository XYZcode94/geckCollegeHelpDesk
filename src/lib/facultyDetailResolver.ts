// src/lib/facultyDetailResolver.ts

import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";
import { resolveFacultyPhoto } from "@/lib/facultyPhotoResolver";

export interface ResolvedFacultyFull {
  id: string;
  fullName: string;
  designation: string;
  departmentName: string;
  departmentCode: string;
  email: string;
  phone: string;
  office: string;
  bio: string;
  qualifications: string[];
  researchInterests: string[];
  publicationsCount: number;
  avatarUrl: string | null;
  isRegistered: boolean;
}

interface JsonFacultyEntry {
  id?: string;
  name?: string;
  fullName?: string;
  role?: string;
  designation?: string;
  qualification?: string;
  specialization?: string;
  email?: string;
  phone?: string;
  image?: string;
  avatarUrl?: string;
  bio?: string;
  office?: string;
}

export async function resolveFacultyMember(identifier: string): Promise<ResolvedFacultyFull | null> {
  const cleanId = identifier.trim().toLowerCase();

  // -------------------------------------------------------------------------
  // Priority 1: Check Registered ERP Staff Account by ID, EmployeeID, or Email
  // -------------------------------------------------------------------------
  const dbStaff = await prisma.staff.findFirst({
    where: {
      OR: [
        { id: cleanId },
        { employeeId: { equals: cleanId, mode: "insensitive" } },
        { email: { equals: cleanId, mode: "insensitive" } },
      ],
    },
    include: {
      primaryDepartment: {
        include: { publicProfile: true },
      },
      facultyProfile: true,
    },
  }).catch(() => null);

  // If the staff member exists, look for their extended profile in publicProfile or static data
  if (dbStaff) {
    let mockQualifications: string[] = ["M.Tech / Ph.D."];
    let mockSpecialization: string[] = ["Engineering Instruction & Research"];
    let mockBio = "Academic faculty member contributing to departmental teaching, research, and laboratory mentoring.";
    let mockOffice = `${dbStaff.department || "Academic"} Department Block`;

    // Search department JSON data for rich academic qualifications
    const rawList = dbStaff.primaryDepartment?.publicProfile?.facultyMembers;
    if (Array.isArray(rawList)) {
      const match = (rawList as unknown as JsonFacultyEntry[]).find(
        (f) => (f.email || "").toLowerCase().trim() === dbStaff.email.toLowerCase().trim()
      );
      if (match) {
        if (match.qualification) mockQualifications = [match.qualification];
        if (match.specialization) mockSpecialization = [match.specialization];
        if (match.bio) mockBio = match.bio;
        if (match.office) mockOffice = match.office;
      }
    }

    const { effectivePhotoUrl } = resolveFacultyPhoto({
      personalPhotoUrl: dbStaff.avatarUrl,
      defaultPhotoUrl: dbStaff.facultyProfile?.defaultPhotoUrl || null,
      stableId: dbStaff.employeeId,
      email: dbStaff.email,
      fullName: dbStaff.fullName,
    });

    return {
      id: dbStaff.employeeId || dbStaff.id,
      fullName: dbStaff.fullName,
      designation: dbStaff.designation || "Assistant Professor",
      departmentName: dbStaff.department || dbStaff.primaryDepartment?.name || "Engineering Department",
      departmentCode: dbStaff.primaryDepartment?.code || "ENGG",
      email: dbStaff.email,
      phone: dbStaff.phone || "+91 1800-001-9911",
      office: mockOffice,
      bio: mockBio,
      qualifications: mockQualifications,
      researchInterests: mockSpecialization,
      publicationsCount: 10,
      avatarUrl: effectivePhotoUrl,
      isRegistered: true,
    };
  }

  // -------------------------------------------------------------------------
  // Priority 2: Unregistered Faculty from Department JSON Profiles
  // -------------------------------------------------------------------------
  const allDepts = await prisma.department.findMany({
    include: { publicProfile: true },
  }).catch(() => []);

  for (const d of allDepts) {
    const rawFaculty = d.publicProfile?.facultyMembers;
    if (Array.isArray(rawFaculty)) {
      const jsonFaculty = rawFaculty as unknown as JsonFacultyEntry[];
      const found = jsonFaculty.find((f) => {
        const email = (f.email || "").toLowerCase().trim();
        const idMatch = (f.id || "").toLowerCase().trim();
        const slug = (f.name || f.fullName || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
        return email === cleanId || idMatch === cleanId || slug === cleanId || email.startsWith(cleanId);
      });

      if (found) {
        const cleanEmail = (found.email || "").toLowerCase().trim();
        const stableId = found.id || (cleanEmail ? cleanEmail.split("@")[0] : `FAC-${d.code}`);
        const fullName = found.name || found.fullName || "Faculty Member";

        const { effectivePhotoUrl } = resolveFacultyPhoto({
          personalPhotoUrl: null,
          defaultPhotoUrl: found.image || found.avatarUrl || null,
          stableId,
          email: cleanEmail,
          fullName,
        });

        return {
          id: stableId,
          fullName,
          designation: found.role || found.designation || "Assistant Professor",
          departmentName: d.name,
          departmentCode: d.code,
          email: found.email || `faculty.${d.code.toLowerCase()}@geckishanganj.ac.in`,
          phone: found.phone || "+91 1800-001-9911",
          office: found.office || `${d.code} Department Block`,
          bio: found.bio || "Academic faculty member contributing to departmental teaching, research, and technical guidance.",
          qualifications: [found.qualification || "M.Tech / Ph.D."],
          researchInterests: [found.specialization || "Engineering Research"],
          publicationsCount: 8,
          avatarUrl: effectivePhotoUrl,
          isRegistered: false,
        };
      }
    }
  }

  // -------------------------------------------------------------------------
  // Priority 3: Fallback to In-Memory Static Mock Data (src/data/departments.ts)
  // -------------------------------------------------------------------------
  for (const deptKey of Object.keys(DEPARTMENTS)) {
    const dept = DEPARTMENTS[deptKey];
    if (Array.isArray(dept.faculty)) {
      const found = dept.faculty.find((f, idx) => {
        const email = (f.email || "").toLowerCase().trim();
        const slug = f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const generatedId = `emp-${dept.code.toLowerCase()}-${idx + 1}`;
        return email === cleanId || slug === cleanId || generatedId === cleanId || email.startsWith(cleanId);
      });

      if (found) {
        const cleanEmail = (found.email || "").toLowerCase().trim();
        const stableId = cleanEmail ? cleanEmail.split("@")[0] : `FAC-${dept.code}`;

        const { effectivePhotoUrl } = resolveFacultyPhoto({
          personalPhotoUrl: null,
          defaultPhotoUrl: (found as { image?: string }).image || null,
          stableId,
          email: cleanEmail,
          fullName: found.name,
        });

        return {
          id: stableId,
          fullName: found.name,
          designation: found.role || "Assistant Professor",
          departmentName: dept.name,
          departmentCode: dept.code,
          email: found.email || `faculty.${dept.code.toLowerCase()}@geckishanganj.ac.in`,
          phone: "+91 1800-001-9911",
          office: `${dept.code} Department Block`,
          bio: "Academic faculty member contributing to departmental instruction, laboratory mentorship, and student engineering projects.",
          qualifications: [found.qualification || "M.Tech / Ph.D."],
          researchInterests: [found.specialization || "Core Engineering"],
          publicationsCount: 6,
          avatarUrl: effectivePhotoUrl,
          isRegistered: false,
        };
      }
    }
  }

  return null;
}