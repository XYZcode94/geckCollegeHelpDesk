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
    const cleanId = decodeURIComponent(id).trim();

    const record = await prisma.facultyMember.findFirst({
      where: {
        OR: [
          { id: cleanId },
          { facultyCode: { equals: cleanId, mode: "insensitive" } },
          { email: { equals: cleanId, mode: "insensitive" } },
        ],
      },
      include: {
        department: { select: { id: true, code: true, name: true, slug: true } },
        staff: { select: { employeeId: true, avatarUrl: true, phone: true } },
      },
    });

    if (!record) {
      for (const dept of Object.values(DEPARTMENTS)) {
        const prefix = `${dept.code.toLowerCase()}-fac-`;
        for (let i = 0; i < (dept.faculty || []).length; i += 1) {
          const fallbackId = `${prefix}${i + 1}`;
          const f = dept.faculty[i];
          if (
            cleanId.toLowerCase() === fallbackId ||
            cleanId.toLowerCase() === f.email.toLowerCase()
          ) {
            return NextResponse.json({
              success: true,
              faculty: {
                id: fallbackId,
                facultyCode: null,
                fullName: f.name,
                designation: f.role,
                qualification: f.qualification,
                specialization: f.specialization,
                email: f.email,
                phone: f.phone || null,
                office: null,
                bio: null,
                department: {
                  id: dept.id,
                  code: dept.code,
                  name: dept.name,
                  slug: dept.slug || dept.code.toLowerCase(),
                },
                photoUrl:
                  f.image ||
                  resolveFacultyPhoto({ email: f.email, fullName: f.name }).effectivePhotoUrl,
              },
            });
          }
        }
      }

      return NextResponse.json(
        { success: false, message: "Faculty profile not found." },
        { status: 404 }
      );
    }

    const { effectivePhotoUrl } = resolveFacultyPhoto({
      personalPhotoUrl: record.staff?.avatarUrl || null,
      defaultPhotoUrl: record.defaultPhotoUrl || null,
      stableId: record.facultyCode,
      email: record.email,
      fullName: record.fullName,
    });

    return NextResponse.json({
      success: true,
      faculty: {
        id: record.id,
        facultyCode: record.facultyCode,
        fullName: record.fullName,
        designation: record.designation,
        qualification: record.qualification,
        specialization: record.specialization,
        email: record.email,
        phone: record.phone || record.staff?.phone || null,
        office: record.office,
        bio: record.bio,
        department: record.department,
        photoUrl: effectivePhotoUrl,
      },
    });
  } catch (error) {
    console.error("Faculty Detail GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch faculty profile." },
      { status: 500 }
    );
  }
}
