import React from "react";
import { unstable_cache } from "next/cache";
import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import {
  DepartmentsClientView,
  DepartmentListItem,
} from "@/components/departments/DepartmentsClientView";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const revalidate = 300;

export const metadata: Metadata = createPageMetadata({
  path: "/departments",
  title: "Engineering Departments & B.Tech Programmes",
  description:
    "Explore engineering departments, programme information, laboratories, faculty listings, and curricula at Government Engineering College Kishanganj.",
});

const getCachedDepartmentsIndex = unstable_cache(
  async (): Promise<DepartmentListItem[]> => {
    const dbDepartments = await prisma.department.findMany({
      include: {
        hod: {
          select: {
            fullName: true,
          },
        },
        publicProfile: {
          select: {
            hodName: true,
            labOverview: true,
            facilities: true,
          },
        },
      },
      orderBy: { code: "asc" },
    });

    return dbDepartments.map((dept) => {
      let labs: string[] = [];
      if (Array.isArray(dept.labs) && dept.labs.length > 0) {
        labs = dept.labs;
      } else if (dept.publicProfile?.facilities) {
        labs = dept.publicProfile.facilities
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
      }

      const hodName =
        dept.publicProfile?.hodName ||
        dept.hod?.fullName ||
        "";

      return {
        id: dept.id,
        slug: dept.slug,
        code: dept.code,
        name: dept.name,
        overview:
          dept.overview ||
          dept.description ||
          dept.publicProfile?.labOverview ||
          "",
        hodName,
        establishedYear: dept.establishedYear,
        intakeCapacity: dept.intakeCapacity ?? 0,
        labs,
      };
    });
  },
  ["departments-index-page"],
  { revalidate: 300, tags: ["departments"] }
);

export default async function DepartmentsIndexPage() {
  let departments: DepartmentListItem[] = [];

  if (isDatabaseConfigured()) {
    try {
      departments = await getCachedDepartmentsIndex();
    } catch (error) {
      console.error("Failed to query database departments:", error);
    }
  }

  return <DepartmentsClientView initialDepartments={departments} />;
}
