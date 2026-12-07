import React from "react";
import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";
import {
  ContactClientView,
  DepartmentOption,
  EmergencyHelpline,
} from "@/components/contact/ContactClientView";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  path: "/contact",
  title: "Contact Government Engineering College Kishanganj",
  description:
    "Find published campus contact information, office details, and public inquiry options for Government Engineering College Kishanganj.",
});

export default async function ContactPage() {
  let departments: DepartmentOption[] = [];
  let securityStatusText = "GATE_OPEN";
  let pageConfig: any = null;

  try {
    const [dbDepts, configRecord] = await Promise.all([
      prisma.department.findMany({
        select: {
          code: true,
          name: true,
        },
        orderBy: { code: "asc" },
      }),
      prisma.contactPageConfig.findUnique({
        where: { id: "default" },
      }),
    ]);

    if (dbDepts.length > 0) {
      departments = dbDepts;
    }

    pageConfig = configRecord;

    const client: any = prisma;
    if (client.liveStatus) {
      const securityRecord = await client.liveStatus.findFirst({
        where: { id: "security" },
      });
      if (securityRecord?.status) {
        securityStatusText = securityRecord.status.toUpperCase().replace(/\s+/g, "_");
      }
    }
  } catch (error) {
    console.error("Database query failed for contact page:", error);
  }

  // Fallback defaults if DB is temporarily empty
  if (departments.length === 0) {
    departments = Object.values(DEPARTMENTS).map(({ code, name }) => ({ code, name }));
  }

  const helplines: EmergencyHelpline[] | undefined =
    Array.isArray(pageConfig?.emergencyHelplines) && pageConfig.emergencyHelplines.length > 0
      ? pageConfig.emergencyHelplines
      : undefined;

  return (
    <ContactClientView
      departments={departments}
      emergencyHelplines={helplines}
      securityStatusText={securityStatusText}
      campusAddress={pageConfig?.campusAddress}
      officeHours={pageConfig?.officeHours}
      officialEmail={pageConfig?.officialEmail}
      mapEmbedUrl={pageConfig?.mapEmbedUrl}
      coordinatesText={pageConfig?.coordinatesText}
    />
  );
}