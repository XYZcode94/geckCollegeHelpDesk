import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { campusFeaturesData } from "@/data/campusData";
import { normalizeRouteSlug } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawSlug = searchParams.get("slug");

    if (rawSlug) {
      const normalized = normalizeRouteSlug(rawSlug) || rawSlug.toLowerCase().trim();
      const [dbFeature, dbClub] = await Promise.all([
        prisma.campusFeature
          .findFirst({ where: { slug: { equals: normalized, mode: "insensitive" } } })
          .catch(() => null),
        prisma.campusClub
          .findFirst({
            where: {
              isActive: true,
              OR: [
                { slug: { equals: normalized, mode: "insensitive" } },
                { slug: { equals: `/clubs/${normalized}`, mode: "insensitive" } },
                { slug: { equals: `clubs/${normalized}`, mode: "insensitive" } },
              ],
            },
          })
          .catch(() => null),
      ]);

      if (dbFeature) {
        return NextResponse.json({ success: true, feature: dbFeature });
      }
      if (dbClub) {
        return NextResponse.json({ success: true, feature: dbClub });
      }
      const fallback = campusFeaturesData[normalized];
      if (fallback) {
        return NextResponse.json({ success: true, feature: fallback });
      }
      return NextResponse.json(
        { success: false, message: "Campus feature not found." },
        { status: 404 }
      );
    }

    const [features, clubs] = await Promise.all([
      prisma.campusFeature.findMany({ orderBy: { name: "asc" } }).catch(() => []),
      prisma.campusClub
        .findMany({ where: { isActive: true }, orderBy: { name: "asc" } })
        .catch(() => []),
    ]);

    const fallbackList = Object.values(campusFeaturesData);

    return NextResponse.json({
      success: true,
      features: features.length > 0 ? features : fallbackList,
      clubs,
    });
  } catch (error) {
    console.error("Campus Features GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch campus features." },
      { status: 500 }
    );
  }
}
