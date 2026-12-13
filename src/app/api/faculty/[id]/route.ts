import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";
import { resolveFacultyPhoto } from "@/lib/facultyPhotoResolver";
import { resolveFacultyMember } from "@/lib/facultyDetailResolver";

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
                facultyCode: fallbackId,
                fullName: f.name,
                designation: f.role,
                qualification: f.qualification,
                qualifications: f.qualification ? [f.qualification] : ["M.Tech / Ph.D."],
                specialization: f.specialization,
                researchInterests: f.specialization ? [f.specialization] : ["Core Engineering"],
                publicationsCount: 6,
                email: f.email,
                phone: f.phone || null,
                office: `${dept.code} Department Block`,
                bio: `Faculty member in ${dept.name}, contributing to undergraduate teaching, laboratories, and student project supervision.`,
                isRegistered: false,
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

      const resolved = await resolveFacultyMember(cleanId);
      if (resolved) {
        return NextResponse.json({
          success: true,
          faculty: {
            id: resolved.id,
            facultyCode: resolved.id,
            fullName: resolved.fullName,
            designation: resolved.designation,
            qualification: resolved.qualifications[0] || "M.Tech / Ph.D.",
            qualifications: resolved.qualifications,
            specialization: resolved.researchInterests[0] || "Engineering Instruction & Research",
            researchInterests: resolved.researchInterests,
            publicationsCount: resolved.publicationsCount,
            email: resolved.email,
            phone: resolved.phone,
            office: resolved.office,
            bio: resolved.bio,
            isRegistered: resolved.isRegistered,
            department: {
              id: resolved.departmentCode.toLowerCase(),
              code: resolved.departmentCode,
              name: resolved.departmentName,
              slug: resolved.departmentCode.toLowerCase(),
            },
            photoUrl: resolved.avatarUrl,
          },
        });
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
        qualifications: record.qualification ? [record.qualification] : ["M.Tech / Ph.D."],
        specialization: record.specialization,
        researchInterests: record.specialization ? [record.specialization] : ["Engineering Instruction & Research"],
        publicationsCount: record.staff ? 10 : 8,
        email: record.email,
        phone: record.phone || record.staff?.phone || null,
        office: record.office || `${record.department.code} Department Block`,
        bio:
          record.bio ||
          `Faculty member in ${record.department.name}, contributing to undergraduate teaching, laboratories, and technical research.`,
        isRegistered: Boolean(record.staff),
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
