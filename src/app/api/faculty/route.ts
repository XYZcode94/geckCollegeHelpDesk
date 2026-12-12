import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { resolveFacultyPhoto } from "@/lib/facultyPhotoResolver";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const departmentCode = searchParams.get("department")?.trim();
    const query = searchParams.get("query")?.trim();

    const members = await prisma.facultyMember.findMany({
      where: {
        ...(departmentCode
          ? { department: { code: { equals: departmentCode, mode: "insensitive" } } }
          : {}),
        ...(query
          ? {
              OR: [
                { fullName: { contains: query, mode: "insensitive" } },
                { designation: { contains: query, mode: "insensitive" } },
                { specialization: { contains: query, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        department: { select: { id: true, code: true, name: true, slug: true } },
        staff: { select: { id: true, employeeId: true, avatarUrl: true, phone: true } },
      },
      orderBy: [{ department: { code: "asc" } }, { fullName: "asc" }],
    });

    return NextResponse.json({
      success: true,
      faculty: members.map((m) => {
        const { effectivePhotoUrl } = resolveFacultyPhoto({
          personalPhotoUrl: m.staff?.avatarUrl || null,
          defaultPhotoUrl: m.defaultPhotoUrl || null,
          stableId: m.facultyCode,
          email: m.email,
          fullName: m.fullName,
        });

        return {
          id: m.id,
          facultyCode: m.facultyCode,
          fullName: m.fullName,
          designation: m.designation,
          qualification: m.qualification,
          specialization: m.specialization,
          email: m.email,
          phone: m.phone || m.staff?.phone || null,
          office: m.office,
          bio: m.bio,
          department: m.department,
          photoUrl: effectivePhotoUrl,
        };
      }),
    });
  } catch (error) {
    console.error("Public Faculty Directory GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load faculty directory." },
      { status: 500 }
    );
  }
}
