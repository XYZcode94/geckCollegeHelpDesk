import React from "react";
import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";
import {
  LandingClientView,
  DepartmentSummary,
  NoticeSummary,
} from "@/components/home/LandingClientView";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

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

export default async function CollegeLandingPage() {
  let departments: DepartmentSummary[] = [];
  let notices: NoticeSummary[] = [];

  try {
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

    // 1. Process undergraduate engineering branches
    if (dbDepts && dbDepts.length > 0) {
      departments = dbDepts.map((d) => ({
        id: d.id,
        code: d.code,
        name: d.name,
        description: d.overview || d.description,
        href: `/departments/${d.slug || d.code.toLowerCase() || d.id}`,
      }));
    }

    // 2. Process Notices
    if (dbNotices && dbNotices.length > 0) {
      notices = dbNotices.map((n) => ({
        id: n.id,
        title: n.title,
        category: n.category,
        date: n.date ? new Date(n.date).toISOString() : new Date().toISOString(),
        isImportant: Boolean(n.isImportant),
      }));
    }
  } catch (error) {
    console.error("Landing page database queries failed, falling back to static:", error);
  }

  // Fallback if database has no rows
  if (departments.length === 0) {
    departments = Object.values(DEPARTMENTS)
      .filter((department) => department.intakeCapacity > 0)
      .map((s) => ({
        id: s.id,
        code: s.code,
        name: s.name,
        description: s.overview,
        href: `/departments/${s.id}`,
      }));
  }

  return <LandingClientView departments={departments} notices={notices} />;
}