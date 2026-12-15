import prisma from "@/lib/prisma";
import { resolveFacultyPhoto } from "@/lib/facultyPhotoResolver";

const GENERIC_PLACEHOLDER_SPECS = new Set([
  "engineering instruction & research",
  "engineering research",
  "core engineering",
]);

function normalizeKey(value: string | null | undefined): string {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function cleanQualification(value: string | null | undefined): string {
  return String(value || "").trim();
}

function cleanSpecialization(value: string | null | undefined): string {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  if (GENERIC_PLACEHOLDER_SPECS.has(trimmed.toLowerCase())) return "";
  return trimmed;
}

export interface CanonicalFacultyRecord {
  id: string;
  staffId: string;
  facultyCode: string;
  aliasIds: string[];
  fullName: string;
  role: string;
  designation: string;
  qualification: string;
  qualifications: string[];
  specialization: string;
  researchInterests: string[];
  email: string;
  phone: string | null;
  office: string | null;
  bio: string | null;
  isRegistered: boolean;
  department: {
    id: string;
    code: string;
    name: string;
    slug: string | null;
  } | null;
  photoUrl: string | null;
}

export async function getCanonicalFacultyDirectory(): Promise<CanonicalFacultyRecord[]> {
  const [staffRows, facultyMembers, departments] = await Promise.all([
    prisma.staff.findMany({
      where: {
        role: { in: ["FACULTY", "HOD"] },
        status: "ACTIVE",
      },
      include: {
        primaryDepartment: {
          select: { id: true, code: true, name: true, slug: true },
        },
        headedDepartment: {
          select: { id: true, code: true, name: true, slug: true },
        },
        facultyProfile: true,
      },
      orderBy: { fullName: "asc" },
    }),
    prisma.facultyMember.findMany({
      orderBy: { updatedAt: "desc" },
    }),
    prisma.department.findMany({
      select: { id: true, code: true, name: true, slug: true },
    }),
  ]);

  const fmByEmail = new Map<string, (typeof facultyMembers)[number]>();
  const fmByName = new Map<string, (typeof facultyMembers)[number]>();
  const allFmAliasesByName = new Map<string, string[]>();
  for (const fm of facultyMembers) {
    const eKey = fm.email.trim().toLowerCase();
    if (eKey && !fmByEmail.has(eKey)) fmByEmail.set(eKey, fm);
    const nKey = normalizeKey(fm.fullName);
    if (nKey) {
      if (!fmByName.has(nKey)) fmByName.set(nKey, fm);
      const list = allFmAliasesByName.get(nKey) || [];
      list.push(fm.id, fm.facultyCode, eKey);
      allFmAliasesByName.set(nKey, list);
    }
  }

  const deptByName = new Map<string, (typeof departments)[number]>();
  for (const d of departments) {
    deptByName.set(d.name.trim().toLowerCase(), d);
    deptByName.set(d.code.trim().toLowerCase(), d);
  }

  const records: CanonicalFacultyRecord[] = staffRows.map((s) => {
    const emailLower = s.email.trim().toLowerCase();
    const matchedFm =
      s.facultyProfile ||
      fmByEmail.get(emailLower) ||
      fmByName.get(normalizeKey(s.fullName)) ||
      null;

    const dept =
      s.primaryDepartment ||
      s.headedDepartment ||
      deptByName.get((s.department || "").trim().toLowerCase()) ||
      null;

    const qual = cleanQualification(matchedFm?.qualification);
    const spec = cleanSpecialization(matchedFm?.specialization);
    const office = matchedFm?.office?.trim() || null;
    const bio = matchedFm?.bio?.trim() || null;
    const phone = s.phone?.trim() || matchedFm?.phone?.trim() || null;

    const { effectivePhotoUrl } = resolveFacultyPhoto({
      personalPhotoUrl: s.avatarUrl || null,
      defaultPhotoUrl: matchedFm?.defaultPhotoUrl || null,
      stableId: s.employeeId || matchedFm?.facultyCode || null,
      email: emailLower,
      fullName: s.fullName,
    });

    const aliases = new Set<string>(
      [
        s.id,
        s.employeeId,
        emailLower,
        matchedFm?.id,
        matchedFm?.facultyCode,
        matchedFm?.email?.trim().toLowerCase(),
        ...(allFmAliasesByName.get(normalizeKey(s.fullName)) || []),
        normalizeKey(s.fullName),
      ].filter((v): v is string => Boolean(v && v.trim()))
    );

    return {
      id: s.employeeId || s.id,
      staffId: s.id,
      facultyCode: s.employeeId,
      aliasIds: Array.from(aliases),
      fullName: s.fullName,
      role: s.role,
      designation: s.designation || "Faculty Member",
      qualification: qual,
      qualifications: qual ? [qual] : [],
      specialization: spec,
      researchInterests: spec ? [spec] : [],
      email: s.email,
      phone,
      office,
      bio,
      isRegistered: true,
      department: dept,
      photoUrl: effectivePhotoUrl,
    };
  });

  return records.sort(
    (a, b) =>
      (a.department?.code || "").localeCompare(b.department?.code || "") ||
      a.fullName.localeCompare(b.fullName)
  );
}

export async function findCanonicalFacultyByIdentifier(
  identifier: string
): Promise<CanonicalFacultyRecord | null> {
  const raw = decodeURIComponent(identifier || "").trim();
  if (!raw) return null;

  const lower = raw.toLowerCase();
  const normalized = normalizeKey(raw);
  const directory = await getCanonicalFacultyDirectory();

  for (const item of directory) {
    if (
      item.id.toLowerCase() === lower ||
      item.staffId.toLowerCase() === lower ||
      item.facultyCode.toLowerCase() === lower ||
      item.email.toLowerCase() === lower ||
      item.aliasIds.some((a) => a.toLowerCase() === lower || normalizeKey(a) === normalized)
    ) {
      return item;
    }
  }

  // Match slug forms like "prof-niraj-kumar" or email prefix before "@"
  for (const item of directory) {
    const emailPrefix = item.email.split("@")[0]?.toLowerCase() || "";
    const slug = item.fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (slug === lower || (emailPrefix && emailPrefix === lower)) {
      return item;
    }
  }

  return null;
}
