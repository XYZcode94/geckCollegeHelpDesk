import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const dbDepts = await prisma.department.findMany({
      include: {
        hod: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
        publicProfile: true,
      },
      orderBy: { code: "asc" },
    });

    const departments = dbDepts.map((dept) => {
      let labs: string[] = [];
      if (Array.isArray(dept.labs) && dept.labs.length > 0) {
        labs = dept.labs;
      } else if (dept.publicProfile?.facilities) {
        labs = dept.publicProfile.facilities
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
      }

      const hodName = dept.publicProfile?.hodName || dept.hod?.fullName || null;

      return {
        id: dept.id,
        code: dept.code,
        name: dept.name,
        slug: dept.slug || dept.code.toLowerCase(),
        tagline: dept.tagline || null,
        description: dept.description || null,
        overview:
          dept.overview ||
          dept.description ||
          dept.publicProfile?.labOverview ||
          null,
        intakeCapacity: dept.intakeCapacity ?? 0,
        establishedYear: dept.establishedYear,
        labs,
        hod: hodName
          ? {
              id: dept.hod?.id || dept.id,
              fullName: hodName,
              email: dept.publicProfile?.hodEmail || dept.hod?.email || "",
              phone: dept.publicProfile?.hodPhone || dept.hod?.phone || null,
            }
          : null,
      };
    });

    return NextResponse.json(
      { success: true, departments },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error: unknown) {
    console.error("Departments GET Error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch departments." }, { status: 500 });
  }
}
