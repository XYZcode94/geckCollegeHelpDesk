import React from "react";
import { unstable_cache } from "next/cache";
import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import {
  LandingClientView,
  DepartmentSummary,
  NoticeSummary,
} from "@/components/home/LandingClientView";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const revalidate = 60;

export const metadata: Metadata = createPageMetadata({
  path: "/",
  title: "Government Engineering College Kishanganj",
  description:
    "Official portal for Government Engineering College Kishanganj, Bihar, with admissions, engineering departments, academic notices, results, resources, and campus information.",
  keywords: [
    "Government Engineering College Kishanganj",
    "GEC Kishanganj",
    "Engineering college in Bihar",
  ],
});

const getCachedLandingData = unstable_cache(
  async (): Promise<{
    departments: DepartmentSummary[];
    notices: NoticeSummary[];
  }> => {
    const [dbDepts, dbNotices] = await Promise.all([
      prisma.department.findMany({
        where: { intakeCapacity: { gt: 0 } },
        select: {
          id: true,
          code: true,
          name: true,
          slug: true,
          overview: true,
          description: true,
        },
        orderBy: { code: "asc" },
      }),
      prisma.notice.findMany({
        select: {
          id: true,
          title: true,
          category: true,
          date: true,
          isImportant: true,
        },
        orderBy: [{ isImportant: "desc" }, { date: "desc" }, { id: "desc" }],
        take: 5,
      }),
    ]);

    const departments = dbDepts.map((d) => ({
      id: d.id,
      code: d.code,
      name: d.name,
      description: d.overview || d.description,
      href: `/departments/${d.slug || d.code.toLowerCase() || d.id}`,
    }));

    const notices = dbNotices.map((n) => ({
      id: n.id,
      title: n.title,
      category: n.category,
      date: n.date ? new Date(n.date).toISOString() : new Date().toISOString(),
      isImportant: Boolean(n.isImportant),
    }));

    return { departments, notices };
  },
  ["landing-page-data"],
  { revalidate: 60, tags: ["departments", "notices"] }
);

export default async function CollegeLandingPage() {
  let departments: DepartmentSummary[] = [];
  let notices: NoticeSummary[] = [];

  if (isDatabaseConfigured()) {
    try {
      const data = await getCachedLandingData();
      departments = data.departments;
      notices = data.notices;
    } catch (error) {
      console.error("Landing page database queries failed:", error);
    }
  }

  return <LandingClientView departments={departments} notices={notices} />;
}
