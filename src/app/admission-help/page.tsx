import React from "react";
import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";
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
      where: { intakeCapacity: { gt: 0 } },
      select: {
        id: true,
        name: true,
        code: true,
        intakeCapacity: true,
      },
      orderBy: { code: "asc" },
    });

    if (dbDepts && dbDepts.length > 0) {
      departments = dbDepts.map((d) => ({
        id: d.id,
        name: d.name,
        code: d.code,
        intake: d.intakeCapacity,
      }));
    }
  } catch (error) {
    console.error("Failed to query departments for admission help:", error);
  }

  // Fallback defaults if DB returns empty
  if (departments.length === 0) {
    departments = Object.values(DEPARTMENTS)
      .filter((department) => department.intakeCapacity > 0)
      .map((department) => ({
        id: department.id,
        name: department.name,
        code: department.code,
        intake: department.intakeCapacity,
      }));
  }

  return <AdmissionHelpClientView departments={departments} />;
}