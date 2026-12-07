import React from "react";
import prisma from "@/lib/prisma";
import {
  ResourcesClientView,
  ResourceCardItem,
} from "@/components/resources/ResourcesClientView";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  path: "/resources",
  title: "Academic & Campus Resources",
  description:
    "Explore public academic resources, Bihar Engineering University circulars, library services, curriculum syllabi, academic schedules, and campus support information.",
});

const DEFAULT_RESOURCES: ResourceCardItem[] = [
  {
    id: "curriculum",
    slug: "curriculum",
    title: "BEU Engineering Curriculum & Syllabi",
    category: "Academics",
    description: "Official 4-year credit structure, course codes, and curriculum syllabi prescribed by Bihar Engineering University (BEU), Patna.",
    badge: "AICTE / BEU",
    actionText: "View Curriculum",
  },
  {
    id: "timetable",
    slug: "timetable",
    title: "Academic Routine & Class Timetable",
    category: "Academics",
    description: "Master departmental schedules, theory lecture hours, and laboratory shift rotas for odd and even academic semesters.",
    badge: "Session 2026",
    actionText: "Check Timetable",
  },
  {
    id: "library",
    slug: "library",
    title: "Central Library & Digital Repository",
    category: "Facilities",
    description: "Access institutional book circulation counters, reference reading rooms, NDLI access, and IEEE/e-journal databases.",
    badge: "Central Library",
    actionText: "Access Library",
  },
  {
    id: "calendar",
    slug: "calendar",
    title: "University Academic Calendar & Holidays",
    category: "Academics",
    description: "Official statutory list of gazetted holidays, teaching intervals, mid-semester test slots, and BEU examination windows.",
    badge: "Official Calendar",
    actionText: "View Schedule",
  },
  {
    id: "anti-ragging",
    slug: "anti-ragging",
    title: "Anti-Ragging Cell & Reporting Squad",
    category: "Welfare",
    description: "Statutory AICTE compliance, anti-ragging squad roster, toll-free national hotline, and institutional grievance reporting forms.",
    badge: "Mandatory Cell",
    actionText: "Open Cell Portal",
  },
  {
    id: "hostel",
    slug: "campus/hostel",
    title: "Hostel Administration & Mess Schedulers",
    category: "Campus Life",
    description: "Seat allotment criteria, boarding guidelines, warden directories, and active mess committee rotation menus.",
    badge: "Campus Living",
    actionText: "Hostel Details",
  },
];

export default async function ResourcesPage() {
  let resources: ResourceCardItem[] = [];

  try {
    const dbItems = await prisma.campusResource.findMany({
      where: { isActive: true },
      orderBy: [{ category: "asc" }, { title: "asc" }],
    });

    if (dbItems && dbItems.length > 0) {
      resources = dbItems.map((item) => ({
        id: item.id,
        slug: item.slug,
        title: item.title,
        category: item.category,
        description: item.description,
        badge: item.badge,
        actionText: item.actionText,
        externalUrl: item.externalUrl || undefined,
      }));
    }
  } catch (error) {
    console.error("Failed to query campus resources from database:", error);
  }

  // Fallback to institutional resources if database has no active rows
  if (resources.length === 0) {
    resources = DEFAULT_RESOURCES;
  }

  const categories = Array.from(
    new Set(["ALL", ...resources.map((r) => r.category.trim())])
  );

  return (
    <ResourcesClientView initialResources={resources} categories={categories} />
  );
}