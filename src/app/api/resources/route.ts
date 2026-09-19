// src/app/api/resources/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");

    if (slug) {
      const resource = await prisma.campusResource.findFirst({
        where: {
          slug: { equals: slug.toLowerCase().trim(), mode: "insensitive" },
          isActive: true,
        },
      });

      if (!resource) {
        return NextResponse.json(
          { success: false, message: "Resource not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, resource }, { status: 200 });
    }

    const resources = await prisma.campusResource.findMany({
      where: { isActive: true },
      orderBy: [{ category: "asc" }, { title: "asc" }],
    });

    return NextResponse.json({ success: true, resources }, { status: 200 });
  } catch (error) {
    console.error("Public Resources GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch student resources" },
      { status: 500 }
    );
  }
}