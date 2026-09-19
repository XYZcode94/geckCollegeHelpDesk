import React from "react";
import prisma from "@/lib/prisma";
import {
  ContactClientView,
  DepartmentOption,
  EmergencyHelpline,
} from "@/components/contact/ContactClientView";

export const dynamic = "force-dynamic";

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
    departments = [
      { code: "CSE", name: "Computer Science & Engineering" },
      { code: "AIML", name: "Artificial Intelligence & Machine Learning" },
      { code: "ECE", name: "Electronics & Communication" },
      { code: "EE", name: "Electrical Engineering" },
      { code: "MECH", name: "Mechanical Engineering" },
      { code: "Civil", name: "Civil Engineering" },
    ];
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