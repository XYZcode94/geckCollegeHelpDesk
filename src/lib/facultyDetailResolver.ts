import { findCanonicalFacultyByIdentifier } from "@/lib/canonicalFaculty";

export interface ResolvedFacultyFull {
  id: string;
  fullName: string;
  designation: string;
  departmentName: string;
  departmentCode: string;
  email: string;
  phone: string | null;
  office: string | null;
  bio: string | null;
  qualifications: string[];
  researchInterests: string[];
  avatarUrl: string | null;
  isRegistered: boolean;
}

export async function resolveFacultyMember(identifier: string): Promise<ResolvedFacultyFull | null> {
  const item = await findCanonicalFacultyByIdentifier(identifier).catch(() => null);
  if (!item) return null;

  return {
    id: item.facultyCode || item.id,
    fullName: item.fullName,
    designation: item.designation,
    departmentName: item.department?.name || "",
    departmentCode: item.department?.code || "",
    email: item.email,
    phone: item.phone,
    office: item.office,
    bio: item.bio,
    qualifications: item.qualifications,
    researchInterests: item.researchInterests,
    avatarUrl: item.photoUrl,
    isRegistered: item.isRegistered,
  };
}
