import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const dbDepts = await prisma.department
      .findMany({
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
      })
      .catch(() => []);

    const departments =
      dbDepts.length > 0
        ? dbDepts.map((dept) => {
            const staticMatch = Object.values(DEPARTMENTS).find(
              (d) => d.code.toLowerCase() === dept.code.toLowerCase()
            );

            let labs: string[] = [];
            if (Array.isArray(dept.labs) && dept.labs.length > 0) {
              labs = dept.labs;
            } else if (dept.publicProfile?.facilities) {
              labs = dept.publicProfile.facilities
                .split("\n")
                .map((l) => l.trim())
                .filter(Boolean);
            } else if (staticMatch?.labs) {
              labs = staticMatch.labs;
            }

            const hodName =
              dept.publicProfile?.hodName ||
              dept.hod?.fullName ||
              staticMatch?.hodName ||
              "Not listed";

            return {
              id: dept.id,
              code: dept.code,
              name: dept.name,
              slug: dept.slug || staticMatch?.slug || dept.code.toLowerCase(),
              tagline: dept.tagline || staticMatch?.tagline || null,
              description: dept.description || staticMatch?.overview || null,
              overview:
                dept.overview ||
                dept.description ||
                dept.publicProfile?.labOverview ||
                staticMatch?.overview ||
                null,
              intakeCapacity: dept.intakeCapacity ?? staticMatch?.intakeCapacity ?? 0,
              establishedYear: dept.establishedYear ?? staticMatch?.establishedYear ?? 2019,
              labs,
              hod: {
                id: dept.hod?.id || dept.id,
                fullName: hodName,
                email: dept.publicProfile?.hodEmail || dept.hod?.email || "",
                phone: dept.publicProfile?.hodPhone || dept.hod?.phone || null,
              },
            };
          })
        : Object.values(DEPARTMENTS).map((d) => ({
            id: d.id,
            code: d.code,
            name: d.name,
            slug: d.slug,
            tagline: d.tagline,
            description: d.overview,
            overview: d.overview,
            intakeCapacity: d.intakeCapacity,
            establishedYear: d.establishedYear,
            labs: d.labs,
            hod: {
              id: d.id,
              fullName: d.hodName,
              email: "",
              phone: null,
            },
          }));

    return NextResponse.json({ success: true, departments }, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch departments";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}