import React from "react";
import prisma from "@/lib/prisma";
import {
  AdmissionHelpClientView,
  DepartmentBranch,
} from "@/components/admission/AdmissionHelpClientView";

export const dynamic = "force-dynamic";

export default async function AdmissionHelpPage() {
  let departments: DepartmentBranch[] = [];

  try {
    const dbDepts = await prisma.department.findMany({
      select: {
        id: true,
        name: true,
        code: true,
      },
      orderBy: { code: "asc" },
    });

    if (dbDepts && dbDepts.length > 0) {
      departments = dbDepts.map((d) => ({
        id: d.id,
        name: d.name,
        code: d.code,
      }));
    }
  } catch (error) {
    console.error("Failed to query departments for admission help:", error);
  }

  // Fallback defaults if DB has 0 rows
  if (departments.length === 0) {
    departments = [
      { id: "cse", name: "Computer Science & Engineering", code: "CSE" },
      { id: "aiml", name: "Artificial Intelligence & Machine Learning", code: "AIML" },
      { id: "ece", name: "Electronics & Communication Engineering", code: "ECE" },
      { id: "ee", name: "Electrical Engineering", code: "EE" },
      { id: "mech", name: "Mechanical Engineering", code: "MECH" },
      { id: "civil", name: "Civil Engineering", code: "CIVIL" },
    ];
  }

  return <AdmissionHelpClientView departments={departments} />;
}