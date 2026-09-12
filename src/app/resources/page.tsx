import React from "react";
import prisma from "@/lib/prisma";
import {
  ResourcesClientView,
  ResourceCardItem,
} from "@/components/resources/ResourcesClientView";

export const dynamic = "force-dynamic";

// Baseline static fallback data
const fallbackResources: ResourceCardItem[] = [
  {
    id: "library",
    slug: "library",
    title: "Central Library Services",
    category: "Academic Support",
    description: "Access 85,000+ print volumes, IEEE/ACM digital repositories, reading rooms, and research journals.",
    badge: "Open 24/7",
    actionText: "Access Digital Library",
  },
  {
    id: "notices",
    slug: "notices",
    title: "Official Notice Board",
    category: "Announcements",
    description: "Real-time updates regarding circulars, registration deadlines, and administrative orders.",
    badge: "Updated Daily",
    actionText: "View All Circulars",
  },
  {
    id: "calendar",
    slug: "calendar",
    title: "Academic Calendar 2026-27",
    category: "Schedules",
    description: "Comprehensive semester milestones, instructional working days, mid-terms, and official holidays.",
    badge: "Official Schedule",
    actionText: "Open Calendar Details",
  },
  {
    id: "exams",
    slug: "exams",
    title: "Exam Schedule & Seating",
    category: "Examinations",
    description: "Find semester exam datesheets, hall ticket downloads, and room allocation matrices.",
    badge: "Academic Session",
    actionText: "Check Datesheets",
  },
  {
    id: "curriculum",
    slug: "curriculum",
    title: "Syllabus & Curriculum",
    category: "Academics",
    description: "Full credit structures, electives catalogs, and course objectives for all engineering branches.",
    badge: "AICTE Aligned",
    actionText: "Browse Syllabi",
  },
  {
    id: "timetable",
    slug: "timetable",
    title: "Class & Lab Timetable",
    category: "Schedules",
    description: "Weekly lecture schedules, tutorial groups, and practical laboratory batch allotments.",
    badge: "Semester I-VIII",
    actionText: "View Timetable",
  },
  {
    id: "career",
    slug: "career",
    title: "Career & Placement Cell",
    category: "Training",
    description: "Internship postings, campus placement preparation kits, mock interviews, and resume reviews.",
    badge: "Active Placement Cell",
    actionText: "Explore Opportunities",
  },
  {
    id: "alumni",
    slug: "alumni",
    title: "Alumni Network Portal",
    category: "Training",
    description: "Connect with graduates working across public sector units, tech enterprises, and research institutes.",
    badge: "Active Network",
    actionText: "Connect with Alumni",
  },
  {
    id: "sports-facilities",
    slug: "sports-facilities",
    title: "Sports & Athletic Facilities",
    category: "Campus Life",
    description: "Multi-sport outdoor grounds, badminton courts, gymnasium, and inter-branch championship schedules.",
    badge: "Campus Grounds",
    actionText: "View Facilities",
  },
  {
    id: "counseling",
    slug: "counseling",
    title: "Counseling & Student Wellness",
    category: "Support",
    description: "Confidential one-on-one academic mentoring, stress management, and psychological support.",
    badge: "100% Confidential",
    actionText: "Book a Session",
  },
  {
    id: "health",
    slug: "health",
    title: "Campus Health Services",
    category: "Medical",
    description: "24/7 on-campus dispensary, registered medical officer, first-aid suites, and ambulance dispatch.",
    badge: "24/7 Emergency",
    actionText: "Dispensary Details",
  },
  {
    id: "hostel",
    slug: "hostel",
    title: "Residential & Hostel Desk",
    category: "Accommodation",
    description: "Hostel wardens, room allotments, curfew guidelines, mess schedules, and residential inquiries.",
    badge: "Hostel Wing",
    actionText: "Open Residential Hub",
  },
];

export default async function ResourcesPage() {
  let resources: ResourceCardItem[] = [];

  try {
    // 1. Try querying CampusResource (from seed-frontend.ts)
    const client: any = prisma;
    let dbItems: any[] = [];

    if (client.campusResource) {
      dbItems = await client.campusResource.findMany({
        orderBy: { createdAt: "asc" },
      });
    } else if (client.studentResource) {
      dbItems = await client.studentResource.findMany({
        where: { isActive: true },
        orderBy: { title: "asc" },
      });
    }

    if (dbItems.length > 0) {
      // Merge DB records over the base array (updating matching slugs or appending new ones)
      const dbMap = new Map<string, ResourceCardItem>();

      // Preload with fallback defaults
      for (const item of fallbackResources) {
        dbMap.set(item.slug.toLowerCase(), item);
      }

      // Override or insert DB items
      for (const item of dbItems) {
        const key = (item.slug || item.id).toLowerCase();
        dbMap.set(key, {
          id: item.id || item.slug,
          slug: item.slug || item.id,
          title: item.title,
          category: item.category || "Academic Support",
          description: item.description,
          badge: item.badge || "Official Desk",
          actionText: item.actionText || "Access Resource",
          externalUrl: item.externalUrl || undefined,
        });
      }

      resources = Array.from(dbMap.values());
    }
  } catch (error) {
    console.error("Failed to query resources from database, using fallback:", error);
  }

  if (resources.length === 0) {
    resources = fallbackResources;
  }

  // Derive unique categories dynamically
  const categories = Array.from(
    new Set(["ALL", ...resources.map((r) => r.category.trim())])
  );

  return (
    <ResourcesClientView initialResources={resources} categories={categories} />
  );
}