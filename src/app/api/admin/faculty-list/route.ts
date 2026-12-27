import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { canManageFaculty } from "@/lib/faculty-authorization";
import { ACADEMIC_FACULTY_ROLES } from "@/lib/directoryRoles";
import { resolveFacultyPhoto } from "@/lib/facultyPhotoResolver";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    if (!(await canManageFaculty(req))) {
      return NextResponse.json(
        { success: false, message: "Administrative authorization required." },
        { status: 403 }
      );
    }

    const [staffRows, departments] = await Promise.all([
      prisma.staff.findMany({
        where: {
          role: { in: [...ACADEMIC_FACULTY_ROLES] },
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          employeeId: true,
          designation: true,
          department: true,
          role: true,
          status: true,
          employmentType: true,
          phone: true,
          avatarUrl: true,
          primaryDepartmentId: true,
          primaryDepartment: {
            select: {
              id: true,
              name: true,
              code: true,
              slug: true,
            },
          },
          headedDepartment: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
          facultyProfile: {
            select: {
              id: true,
              facultyCode: true,
              qualification: true,
              specialization: true,
              office: true,
              bio: true,
              defaultPhotoUrl: true,
              phone: true,
            },
          },
        },
        orderBy: [{ role: "desc" }, { fullName: "asc" }],
      }),
      prisma.department.findMany({
        select: { id: true, name: true, code: true, slug: true },
        orderBy: { name: "asc" },
      }),
    ]);

    const faculty = staffRows.map((row) => {
      const resolved = resolveFacultyPhoto({
        personalPhotoUrl: row.avatarUrl || null,
        defaultPhotoUrl: row.facultyProfile?.defaultPhotoUrl || null,
        stableId: row.employeeId || row.facultyProfile?.facultyCode || null,
        email: row.email.trim().toLowerCase(),
      });

      return {
        id: row.id,
        fullName: row.fullName,
        email: row.email,
        employeeId: row.employeeId,
        designation: row.designation,
        department: row.primaryDepartment?.name || row.department,
        role: row.role,
        status: row.status,
        employmentType: row.employmentType,
        phone: row.phone || row.facultyProfile?.phone || null,
        // Authoritative Staff.avatarUrl + resolved preview & source metadata
        avatarUrl: row.avatarUrl || null,
        effectivePhotoUrl: resolved.effectivePhotoUrl,
        photoSource: resolved.source,
        primaryDepartmentId: row.primaryDepartmentId,
        primaryDepartment: row.primaryDepartment,
        isHeadOfDepartment: Boolean(row.headedDepartment) || row.role === "HOD",
        facultyCode: row.facultyProfile?.facultyCode || row.employeeId,
        qualification: row.facultyProfile?.qualification || "",
        specialization:
          row.facultyProfile?.specialization &&
          !["engineering instruction & research", "engineering research"].includes(
            row.facultyProfile.specialization.trim().toLowerCase()
          )
            ? row.facultyProfile.specialization
            : "",
        office: row.facultyProfile?.office || "",
        bio: row.facultyProfile?.bio || "",
      };
    });

    return NextResponse.json(
      { success: true, faculty, departments },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  } catch (error: unknown) {
    console.error("Failed to fetch faculty list:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch faculty list." },
      { status: 500 }
    );
  }
}
