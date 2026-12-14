import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";
import { resolveFacultyPhoto } from "@/lib/facultyPhotoResolver";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const normalizedId = id.toLowerCase().trim();

    const dbDept = await prisma.department
      .findFirst({
        where: {
          OR: [
            { id: normalizedId },
            { code: { equals: normalizedId, mode: "insensitive" } },
            { slug: { equals: normalizedId, mode: "insensitive" } },
          ],
        },
        include: {
          hod: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
              designation: true,
              avatarUrl: true,
            },
          },
          facultyDirectory: {
            include: {
              staff: {
                select: {
                  id: true,
                  employeeId: true,
                  avatarUrl: true,
                  phone: true,
                  status: true,
                },
              },
            },
            orderBy: { fullName: "asc" },
          },
          staffMembers: {
            where: {
              role: { in: ["FACULTY", "HOD"] },
              status: "ACTIVE",
            },
            select: {
              id: true,
              employeeId: true,
              fullName: true,
              designation: true,
              email: true,
              phone: true,
              avatarUrl: true,
            },
            orderBy: { fullName: "asc" },
          },
          publicProfile: true,
          curricula: {
            orderBy: [{ semesterNumber: "asc" }, { semester: "asc" }],
            include: {
              courses: {
                orderBy: [{ order: "asc" }, { code: "asc" }],
              },
            },
          },
        },
      })
      .catch(() => null);

    const staticDept =
      DEPARTMENTS[normalizedId] ||
      Object.values(DEPARTMENTS).find(
        (d) =>
          d.code.toLowerCase() === normalizedId ||
          d.slug?.toLowerCase() === normalizedId
      );

    if (!dbDept && !staticDept) {
      return NextResponse.json(
        { success: false, message: "Department not found." },
        { status: 404 }
      );
    }

    const code = dbDept?.code || staticDept?.code || normalizedId.toUpperCase();
    const name = dbDept?.name || staticDept?.name || "Engineering Department";

    // Merge all 3 faculty sources (DB facultyDirectory -> publicProfile.facultyMembers -> staticDept.faculty) matching web page
    interface MergedDeptFaculty {
      id: string;
      facultyCode: string | null;
      fullName: string;
      designation: string;
      qualification: string;
      specialization: string;
      email: string;
      phone: string | null;
      office: string | null;
      bio: string | null;
      photoUrl: string | null;
    }

    const mergedFaculty: MergedDeptFaculty[] = [];
    const seenFaculty = new Set<string>();
    const addFacultyUnique = (item: MergedDeptFaculty) => {
      const emailKey = item.email?.toLowerCase().trim();
      const nameKey = item.fullName.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (emailKey && seenFaculty.has(`e:${emailKey}`)) return;
      if (nameKey && seenFaculty.has(`n:${nameKey}`)) return;
      if (emailKey) seenFaculty.add(`e:${emailKey}`);
      if (nameKey) seenFaculty.add(`n:${nameKey}`);
      mergedFaculty.push(item);
    };

    for (const f of dbDept?.facultyDirectory || []) {
      if (f.staff && f.staff.status !== "ACTIVE") continue;
      const { effectivePhotoUrl } = resolveFacultyPhoto({
        personalPhotoUrl: f.staff?.avatarUrl || null,
        defaultPhotoUrl: f.defaultPhotoUrl || null,
        stableId: f.facultyCode,
        email: f.email,
        fullName: f.fullName,
      });

      addFacultyUnique({
        id: f.id,
        facultyCode: f.facultyCode,
        fullName: f.fullName,
        designation: f.designation,
        qualification: f.qualification,
        specialization: f.specialization,
        email: f.email,
        phone: f.phone || f.staff?.phone || null,
        office: f.office || null,
        bio: f.bio || null,
        photoUrl: effectivePhotoUrl,
      });
    }

    for (const s of dbDept?.staffMembers || []) {
      const { effectivePhotoUrl } = resolveFacultyPhoto({
        personalPhotoUrl: s.avatarUrl || null,
        defaultPhotoUrl: null,
        stableId: s.employeeId,
        email: s.email,
        fullName: s.fullName,
      });

      addFacultyUnique({
        id: s.employeeId,
        facultyCode: s.employeeId,
        fullName: s.fullName,
        designation: s.designation,
        qualification: "M.Tech / Ph.D.",
        specialization: "Engineering Instruction & Research",
        email: s.email,
        phone: s.phone || null,
        office: `${code} Department Block`,
        bio: null,
        photoUrl: effectivePhotoUrl,
      });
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
      office?: string;
      bio?: string;
    }

    const rawPublicFaculty = dbDept?.publicProfile?.facultyMembers;
    if (Array.isArray(rawPublicFaculty)) {
      for (let i = 0; i < rawPublicFaculty.length; i += 1) {
        const f = rawPublicFaculty[i] as unknown as JsonDeptFaculty;
        const fullName = f.name || f.fullName || "";
        if (!fullName) continue;
        const email = f.email || "";
        const stableId =
          f.id || (email ? email.split("@")[0] : `${code.toLowerCase()}-fac-${i + 1}`);
        const { effectivePhotoUrl } = resolveFacultyPhoto({
          personalPhotoUrl: null,
          defaultPhotoUrl: f.image || f.avatarUrl || null,
          stableId,
          email: email.toLowerCase(),
          fullName,
        });
        addFacultyUnique({
          id: stableId,
          facultyCode: stableId,
          fullName,
          designation: f.role || f.designation || "Faculty Member",
          qualification: f.qualification || "",
          specialization: f.specialization || "",
          email,
          phone: f.phone || null,
          office: f.office || null,
          bio: f.bio || null,
          photoUrl: effectivePhotoUrl,
        });
      }
    }

    for (let i = 0; i < (staticDept?.faculty || []).length; i += 1) {
      const f = staticDept!.faculty[i];
      const fallbackId = `${code.toLowerCase()}-fac-${i + 1}`;
      addFacultyUnique({
        id: fallbackId,
        facultyCode: fallbackId,
        fullName: f.name,
        designation: f.role,
        qualification: f.qualification,
        specialization: f.specialization,
        email: f.email,
        phone: f.phone || null,
        office: `${code} Department Block`,
        bio: null,
        photoUrl:
          f.image ||
          resolveFacultyPhoto({ email: f.email, fullName: f.name }).effectivePhotoUrl,
      });
    }

    let resolvedLabs: string[] = [];
    if (dbDept?.labs && dbDept.labs.length > 0) {
      resolvedLabs = dbDept.labs;
    } else if (dbDept?.publicProfile?.facilities) {
      resolvedLabs = dbDept.publicProfile.facilities
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
    } else if (staticDept?.labs) {
      resolvedLabs = staticDept.labs;
    }

    return NextResponse.json({
      success: true,
      department: {
        id: dbDept?.id || staticDept?.id || normalizedId,
        code,
        slug: dbDept?.slug || staticDept?.slug || code.toLowerCase(),
        name,
        tagline:
          dbDept?.tagline ||
          staticDept?.tagline ||
          "Advancing excellence in engineering education and research.",
        overview:
          dbDept?.overview ||
          dbDept?.description ||
          dbDept?.publicProfile?.labOverview ||
          staticDept?.overview ||
          "",
        labOverview: dbDept?.publicProfile?.labOverview || null,
        establishedYear: dbDept?.establishedYear ?? staticDept?.establishedYear ?? 2019,
        intakeCapacity: dbDept?.intakeCapacity ?? staticDept?.intakeCapacity ?? 60,
        hod: {
          name:
            dbDept?.publicProfile?.hodName ||
            dbDept?.hod?.fullName ||
            staticDept?.hodName ||
            "Head of Department",
          email: dbDept?.publicProfile?.hodEmail || dbDept?.hod?.email || null,
          phone: dbDept?.publicProfile?.hodPhone || dbDept?.hod?.phone || null,
          message: dbDept?.publicProfile?.hodMessage || null,
        },
        labs: resolvedLabs,
        facilities: dbDept?.publicProfile?.facilities || null,
        placementStats: dbDept?.publicProfile?.placementStats || null,
        achievements: dbDept?.publicProfile?.achievements || null,
        clubActivities: dbDept?.publicProfile?.clubActivities || null,
        bannerImage: dbDept?.publicProfile?.bannerImage || null,
        faculty: mergedFaculty,
        curricula:
          dbDept?.curricula && dbDept.curricula.length > 0
            ? dbDept.curricula
            : (staticDept?.curriculum || []).map((c, idx) => ({
                id: `static-sem-${idx + 1}`,
                semester: c.semester,
                semesterNumber: idx + 1,
                courses: c.courses.map((course, cIdx) => ({
                  id: `static-course-${idx + 1}-${cIdx + 1}`,
                  ...course,
                })),
              })),
      },
    });
  } catch (error) {
    console.error("Department Detail GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch department details." },
      { status: 500 }
    );
  }
}
