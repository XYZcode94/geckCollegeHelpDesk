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
                },
              },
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

    const facultyFromDb = (dbDept?.facultyDirectory || []).map((f) => {
      const { effectivePhotoUrl } = resolveFacultyPhoto({
        personalPhotoUrl: f.staff?.avatarUrl || null,
        defaultPhotoUrl: f.defaultPhotoUrl || null,
        stableId: f.facultyCode,
        email: f.email,
        fullName: f.fullName,
      });

      return {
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
      };
    });

    const fallbackFaculty = (staticDept?.faculty || []).map((f, idx) => ({
      id: `${code.toLowerCase()}-fac-${idx + 1}`,
      facultyCode: null,
      fullName: f.name,
      designation: f.role,
      qualification: f.qualification,
      specialization: f.specialization,
      email: f.email,
      phone: f.phone || null,
      office: null,
      bio: null,
      photoUrl: f.image || resolveFacultyPhoto({ email: f.email, fullName: f.name }).effectivePhotoUrl,
    }));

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
        labs:
          dbDept?.labs && dbDept.labs.length > 0
            ? dbDept.labs
            : staticDept?.labs || [],
        facilities: dbDept?.publicProfile?.facilities || null,
        placementStats: dbDept?.publicProfile?.placementStats || null,
        achievements: dbDept?.publicProfile?.achievements || null,
        clubActivities: dbDept?.publicProfile?.clubActivities || null,
        bannerImage: dbDept?.publicProfile?.bannerImage || null,
        faculty: facultyFromDb.length > 0 ? facultyFromDb : fallbackFaculty,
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
