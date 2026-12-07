import React from "react";
import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";
import {
  DepartmentsClientView,
  DepartmentListItem,
} from "@/components/departments/DepartmentsClientView";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  path: "/departments",
  title: "Engineering Departments & B.Tech Programmes",
  description:
    "Explore engineering departments, programme information, laboratories, faculty listings, and curricula at Government Engineering College Kishanganj.",
});

export default async function DepartmentsIndexPage() {
  let departments: DepartmentListItem[] = [];

  try {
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

    if (dbDepartments.length > 0) {
      departments = dbDepartments.map((dept) => {
        // Parse labs from String[] array, publicProfile facilities, or mock fallback
        let labs: string[] = [];
        if (Array.isArray(dept.labs) && dept.labs.length > 0) {
          labs = dept.labs;
        } else if (dept.publicProfile?.facilities) {
          labs = dept.publicProfile.facilities
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);
        } else {
          const staticMatch = Object.values(DEPARTMENTS).find(
            (d) => d.code.toLowerCase() === dept.code.toLowerCase()
          );
          labs = staticMatch?.labs || [];
        }

        const hodName =
          dept.publicProfile?.hodName ||
          dept.hod?.fullName ||
          "Not listed";

        return {
          id: dept.id,
          slug: dept.slug,
          code: dept.code,
          name: dept.name,
          overview:
            dept.overview ||
            dept.description ||
            dept.publicProfile?.labOverview ||
            "Program overview and departmental structure to be updated soon.",
          hodName,
          establishedYear: dept.establishedYear ?? 2019,
          intakeCapacity: dept.intakeCapacity ?? 0,
          labs,
        };
      });
    }
  } catch (error) {
    console.error("Failed to query database departments, falling back to static:", error);
  }

  // Fallback to static mock data if the database returns 0 rows
  if (departments.length === 0) {
    departments = Object.values(DEPARTMENTS).map((d) => ({
      id: d.id,
      slug: d.slug,
      code: d.code,
      name: d.name,
      overview: d.overview,
      hodName: d.hodName,
      establishedYear: d.establishedYear,
      intakeCapacity: d.intakeCapacity,
      labs: d.labs,
    }));
  }

  return <DepartmentsClientView initialDepartments={departments} />;
}