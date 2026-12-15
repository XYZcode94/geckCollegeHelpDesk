import React from "react";
import prisma from "@/lib/prisma";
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

    departments = dbDepartments.map((dept) => {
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
  } catch (error) {
    console.error("Failed to query database departments:", error);
  }

  return <DepartmentsClientView initialDepartments={departments} />;
}
