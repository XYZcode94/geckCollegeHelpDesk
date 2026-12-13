import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";
import {
  admissionOfficers,
  admissionReportingSteps,
  documentChecklist,
  feeMatrix,
} from "@/data/helpdeskData";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    let departments: Array<{
      id: string;
      code: string;
      name: string;
      intakeCapacity: number;
      establishedYear: number;
    }> = [];

    try {
      const dbDepts = await prisma.department.findMany({
        where: { intakeCapacity: { gt: 0 } },
        select: {
          id: true,
          code: true,
          name: true,
          intakeCapacity: true,
          establishedYear: true,
        },
        orderBy: { name: "asc" },
      });
      departments = dbDepts;
    } catch (err) {
      console.warn("Admission Help DB fallback triggered:", err);
    }

    if (departments.length === 0) {
      departments = Object.values(DEPARTMENTS)
        .filter((d) => d.intakeCapacity > 0)
        .map((d) => ({
          id: d.id,
          code: d.code,
          name: d.name,
          intakeCapacity: d.intakeCapacity,
          establishedYear: d.establishedYear,
        }));
    }

    return NextResponse.json({
      success: true,
      departments,
      reportingSteps: admissionReportingSteps,
      documentChecklist,
      feeMatrix,
      admissionOfficers,
    });
  } catch (error) {
    console.error("Admission Help API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load admission helpdesk details." },
      { status: 500 }
    );
  }
}
