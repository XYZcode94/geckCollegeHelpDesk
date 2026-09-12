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

  try {
    // 1. Fetch live departments from DB so the 7th department displays in the dropdown
    const dbDepts = await prisma.department.findMany({
      select: {
        code: true,
        name: true,
      },
      orderBy: { code: "asc" },
    });

    if (dbDepts.length > 0) {
      departments = dbDepts;
    }

    // 2. Fetch live status for Security Gate if present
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

  // Fallback defaults if DB is temporarily unreachable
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

  return (
    <ContactClientView
      departments={departments}
      securityStatusText={securityStatusText}
    />
  );
}