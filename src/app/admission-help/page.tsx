import React from "react";
import prisma from "@/lib/prisma";
import {
  AdmissionHelpClientView,
  DepartmentBranch,
} from "@/components/admission/AdmissionHelpClientView";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admissions & Verification Helpdesk 2026 | GEC Kishanganj",
  description:
    "Official counseling reporting procedure, document verification checklist, BSCC course fee structures, and approved intake for GEC Kishanganj.",
};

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
        intake: 60,
      }));
    }
  } catch (error) {
    console.error("Failed to query departments for admission help:", error);
  }

  // Fallback defaults if DB returns empty
  if (departments.length === 0) {
    departments = [
      { id: "civil", name: "Civil Engineering", code: "CIVIL", intake: 60 },
      { id: "mech", name: "Mechanical Engineering", code: "MECH", intake: 60 },
      { id: "ee", name: "Electrical Engineering", code: "EE", intake: 60 },
      { id: "ece", name: "Electronics & Communication Engineering", code: "ECE", intake: 60 },
      { id: "cse", name: "Computer Science & Engineering", code: "CSE", intake: 60 },
      { id: "aiml", name: "Artificial Intelligence & Machine Learning", code: "AIML", intake: 60 },
    ];
  }

  return <AdmissionHelpClientView departments={departments} />;
}