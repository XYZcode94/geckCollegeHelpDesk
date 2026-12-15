import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCanonicalFacultyDirectory } from "@/lib/canonicalFaculty";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const normalizedId = id.toLowerCase().trim();

    const [dbDept, allCanonicalFaculty] = await Promise.all([
      prisma.department.findFirst({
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
      }),
      getCanonicalFacultyDirectory(),
    ]);

    if (!dbDept) {
      return NextResponse.json(
        { success: false, message: "Department not found." },
        { status: 404 }
      );
    }

    const deptFaculty = allCanonicalFaculty
      .filter((f) => f.department?.id === dbDept.id || f.department?.code.toLowerCase() === dbDept.code.toLowerCase())
      .map((f) => ({
        id: f.id,
        facultyCode: f.facultyCode,
        fullName: f.fullName,
        designation: f.designation,
        qualification: f.qualification,
        specialization: f.specialization,
        email: f.email,
        phone: f.phone,
        office: f.office,
        bio: f.bio,
        photoUrl: f.photoUrl,
      }));

    let resolvedLabs: string[] = [];
    if (Array.isArray(dbDept.labs) && dbDept.labs.length > 0) {
      resolvedLabs = dbDept.labs;
    } else if (dbDept.publicProfile?.facilities) {
      resolvedLabs = dbDept.publicProfile.facilities
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
    }

    return NextResponse.json({
      success: true,
      department: {
        id: dbDept.id,
        code: dbDept.code,
        slug: dbDept.slug || dbDept.code.toLowerCase(),
        name: dbDept.name,
        tagline: dbDept.tagline || null,
        overview:
          dbDept.overview ||
          dbDept.description ||
          dbDept.publicProfile?.labOverview ||
          null,
        labOverview: dbDept.publicProfile?.labOverview || null,
        establishedYear: dbDept.establishedYear,
        intakeCapacity: dbDept.intakeCapacity,
        hod: {
          name: dbDept.publicProfile?.hodName || dbDept.hod?.fullName || null,
          email: dbDept.publicProfile?.hodEmail || dbDept.hod?.email || null,
          phone: dbDept.publicProfile?.hodPhone || dbDept.hod?.phone || null,
          message: dbDept.publicProfile?.hodMessage || null,
        },
        labs: resolvedLabs,
        facilities: dbDept.publicProfile?.facilities || null,
        placementStats: dbDept.publicProfile?.placementStats || null,
        achievements: dbDept.publicProfile?.achievements || null,
        clubActivities: dbDept.publicProfile?.clubActivities || null,
        bannerImage: dbDept.publicProfile?.bannerImage || null,
        faculty: deptFaculty,
        curricula: dbDept.curricula,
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
