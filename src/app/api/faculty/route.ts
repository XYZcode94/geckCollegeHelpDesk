import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";
import { resolveFacultyPhoto } from "@/lib/facultyPhotoResolver";

export const dynamic = "force-dynamic";

interface FacultyDirectoryEntry {
  id: string;
  facultyCode: string | null;
  fullName: string;
  designation: string;
  qualification: string;
  qualifications: string[];
  specialization: string;
  researchInterests: string[];
  publicationsCount: number;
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
  };
  photoUrl: string | null;
}

interface JsonDeptFaculty {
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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const departmentCode = searchParams.get("department")?.trim().toLowerCase();
    const query = searchParams.get("query")?.trim().toLowerCase();

    const [members, staffFaculty, dbDepts] = await Promise.all([
      prisma.facultyMember.findMany({
        include: {
          department: { select: { id: true, code: true, name: true, slug: true } },
          staff: { select: { id: true, employeeId: true, avatarUrl: true, phone: true, status: true } },
        },
        orderBy: [{ department: { code: "asc" } }, { fullName: "asc" }],
      }),
      prisma.staff.findMany({
        where: {
          role: { in: ["FACULTY", "HOD"] },
          status: "ACTIVE",
          primaryDepartmentId: { not: null },
        },
        select: {
          id: true,
          employeeId: true,
          fullName: true,
          designation: true,
          email: true,
          phone: true,
          avatarUrl: true,
          primaryDepartment: { select: { id: true, code: true, name: true, slug: true } },
        },
        orderBy: { fullName: "asc" },
      }),
      prisma.department
        .findMany({
          include: { publicProfile: true },
        })
        .catch(() => []),
    ]);

    const directory: FacultyDirectoryEntry[] = [];
    const seenKeys = new Set<string>();

    const registerEntry = (entry: FacultyDirectoryEntry) => {
      const emailKey = entry.email?.toLowerCase().trim();
      const nameKey = entry.fullName.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (emailKey && seenKeys.has(`e:${emailKey}`)) return;
      if (nameKey && seenKeys.has(`n:${entry.department.code.toLowerCase()}:${nameKey}`)) return;
      if (emailKey) seenKeys.add(`e:${emailKey}`);
      if (nameKey) seenKeys.add(`n:${entry.department.code.toLowerCase()}:${nameKey}`);
      directory.push(entry);
    };

    // 1. Primary FacultyMember records (DB-backed)
    for (const m of members) {
      if (m.staff && m.staff.status !== "ACTIVE") continue;
      const { effectivePhotoUrl } = resolveFacultyPhoto({
        personalPhotoUrl: m.staff?.avatarUrl || null,
        defaultPhotoUrl: m.defaultPhotoUrl || null,
        stableId: m.facultyCode,
        email: m.email,
        fullName: m.fullName,
      });

      registerEntry({
        id: m.id,
        facultyCode: m.facultyCode,
        fullName: m.fullName,
        designation: m.designation,
        qualification: m.qualification || "M.Tech / Ph.D.",
        qualifications: m.qualification ? [m.qualification] : ["M.Tech / Ph.D."],
        specialization: m.specialization || "Engineering Instruction & Research",
        researchInterests: m.specialization ? [m.specialization] : ["Engineering Instruction & Research"],
        publicationsCount: m.staff ? 10 : 8,
        email: m.email,
        phone: m.phone || m.staff?.phone || null,
        office: m.office || `${m.department.code} Department Block`,
        bio:
          m.bio ||
          `Faculty member in ${m.department.name}, contributing to undergraduate instruction, labs, and technical mentorship.`,
        isRegistered: Boolean(m.staff),
        department: m.department,
        photoUrl: effectivePhotoUrl,
      });
    }

    // 2. Live active Staff faculty records not yet linked in FacultyMember
    for (const s of staffFaculty) {
      if (!s.primaryDepartment) continue;
      const { effectivePhotoUrl } = resolveFacultyPhoto({
        personalPhotoUrl: s.avatarUrl || null,
        defaultPhotoUrl: null,
        stableId: s.employeeId,
        email: s.email,
        fullName: s.fullName,
      });

      registerEntry({
        id: s.employeeId,
        facultyCode: s.employeeId,
        fullName: s.fullName,
        designation: s.designation,
        qualification: "M.Tech / Ph.D.",
        qualifications: ["M.Tech / Ph.D."],
        specialization: "Engineering Instruction & Research",
        researchInterests: ["Engineering Instruction & Research"],
        publicationsCount: 10,
        email: s.email,
        phone: s.phone || null,
        office: `${s.primaryDepartment.code} Department Block`,
        bio: `Faculty member in ${s.primaryDepartment.name}, contributing to undergraduate instruction, labs, and technical mentorship.`,
        isRegistered: true,
        department: s.primaryDepartment,
        photoUrl: effectivePhotoUrl,
      });
    }

    // 2. Department Public Profile JSON entries
    for (const d of dbDepts) {
      const rawList = d.publicProfile?.facultyMembers;
      if (!Array.isArray(rawList)) continue;
      const jsonList = rawList as unknown as JsonDeptFaculty[];
      for (let i = 0; i < jsonList.length; i += 1) {
        const f = jsonList[i];
        const fullName = f.name || f.fullName || "";
        if (!fullName) continue;
        const email = (f.email || "").trim();
        const stableCode =
          f.id || (email ? email.split("@")[0] : `${d.code.toLowerCase()}-fac-${i + 1}`);

        const { effectivePhotoUrl } = resolveFacultyPhoto({
          personalPhotoUrl: null,
          defaultPhotoUrl: f.image || f.avatarUrl || null,
          stableId: stableCode,
          email: email.toLowerCase(),
          fullName,
        });

        registerEntry({
          id: stableCode,
          facultyCode: stableCode,
          fullName,
          designation: f.role || f.designation || "Assistant Professor",
          qualification: f.qualification || "M.Tech / Ph.D.",
          qualifications: f.qualification ? [f.qualification] : ["M.Tech / Ph.D."],
          specialization: f.specialization || "Engineering Research",
          researchInterests: f.specialization ? [f.specialization] : ["Engineering Research"],
          publicationsCount: 8,
          email: email || `faculty.${d.code.toLowerCase()}@geckishanganj.ac.in`,
          phone: f.phone || null,
          office: f.office || `${d.code} Department Block`,
          bio:
            f.bio ||
            `Faculty member in ${d.name}, mentoring students in core courses and laboratory projects.`,
          isRegistered: false,
          department: {
            id: d.id,
            code: d.code,
            name: d.name,
            slug: d.slug,
          },
          photoUrl: effectivePhotoUrl,
        });
      }
    }

    // 3. Static Institutional Registry (DEPARTMENTS fallback for all 7 departments)
    for (const dept of Object.values(DEPARTMENTS)) {
      const prefix = `${dept.code.toLowerCase()}-fac-`;
      for (let i = 0; i < (dept.faculty || []).length; i += 1) {
        const f = dept.faculty[i];
        const stableCode = `${prefix}${i + 1}`;
        const { effectivePhotoUrl } = resolveFacultyPhoto({
          personalPhotoUrl: null,
          defaultPhotoUrl: f.image || null,
          stableId: stableCode,
          email: (f.email || "").toLowerCase(),
          fullName: f.name,
        });

        registerEntry({
          id: stableCode,
          facultyCode: stableCode,
          fullName: f.name,
          designation: f.role || "Assistant Professor",
          qualification: f.qualification || "M.Tech / Ph.D.",
          qualifications: f.qualification ? [f.qualification] : ["M.Tech / Ph.D."],
          specialization: f.specialization || "Core Engineering",
          researchInterests: f.specialization ? [f.specialization] : ["Core Engineering"],
          publicationsCount: 6,
          email: f.email || `faculty.${dept.code.toLowerCase()}@geckishanganj.ac.in`,
          phone: f.phone || null,
          office: `${dept.code} Department Block`,
          bio: `Faculty member in ${dept.name}, contributing to undergraduate teaching, laboratories, and technical research.`,
          isRegistered: false,
          department: {
            id: dept.id,
            code: dept.code,
            name: dept.name,
            slug: dept.slug || dept.code.toLowerCase(),
          },
          photoUrl: f.image || effectivePhotoUrl,
        });
      }
    }

    const filtered = directory
      .filter((item) => {
        if (departmentCode && item.department.code.toLowerCase() !== departmentCode) {
          return false;
        }
        if (query) {
          return (
            item.fullName.toLowerCase().includes(query) ||
            item.designation.toLowerCase().includes(query) ||
            item.specialization.toLowerCase().includes(query) ||
            item.department.name.toLowerCase().includes(query)
          );
        }
        return true;
      })
      .sort(
        (a, b) =>
          a.department.code.localeCompare(b.department.code) ||
          a.fullName.localeCompare(b.fullName)
      );

    return NextResponse.json({
      success: true,
      count: filtered.length,
      faculty: filtered,
    });
  } catch (error) {
    console.error("Public Faculty Directory GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load faculty directory." },
      { status: 500 }
    );
  }
}
