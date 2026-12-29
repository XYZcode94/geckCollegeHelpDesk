import prisma from "@/lib/prisma";
import { Gender } from "@prisma/client";

export interface StudentContext {
  id: string;
  fullName: string;
  rollNo: string;
  email: string;
  department: string;
  gender: Gender | null;
  residenceType: "HOSTELLER" | "DAY_SCHOLAR";
  hostelName: string | null;
}

export interface RoutingResolution {
  assignedStaffId: string;
  routingTag: string;
  assignedStaff: {
    id: string;
    fullName: string;
    designation: string;
    department: string;
    email: string;
  };
}

export async function resolveGrievanceRecipient(
  student: StudentContext,
  params: {
    category: string;
    subcategory?: string;
    clubName?: string;
  }
): Promise<RoutingResolution> {
  const normCategory = params.category.trim().toUpperCase();
  const normSubcategory = params.subcategory?.trim() || null;
  const normClub = params.clubName?.trim() || null;

  // 1. Query all active rules for this category, sorted by priority desc
  const rules = await prisma.routingRule.findMany({
    where: {
      category: normCategory,
      isActive: true,
    },
    include: {
      assignedStaff: {
        select: {
          id: true,
          fullName: true,
          designation: true,
          department: true,
          email: true,
          status: true,
        },
      },
    },
    orderBy: { priority: "desc" },
  });

  // 2. Evaluate rules against student profile attributes
  for (const rule of rules) {
    if (rule.assignedStaff.status !== "ACTIVE") continue;

    // Subcategory check if specified in rule
    if (rule.subcategory && normSubcategory && rule.subcategory.toLowerCase() !== normSubcategory.toLowerCase()) {
      continue;
    }

    // Category-specific attribute matching
    if (normCategory === "HOSTEL") {
      // Check actual assigned hostel first
      if (rule.matchHostel && student.hostelName) {
        if (student.hostelName.toLowerCase().includes(rule.matchHostel.toLowerCase())) {
          return formatResult(rule);
        }
      }
      // Fallback: Gender matching
      if (rule.matchGender && student.gender && rule.matchGender === student.gender) {
        return formatResult(rule);
      }
      continue;
    }

    if (normCategory === "CLUBS") {
      if (rule.matchClub && normClub) {
        if (rule.matchClub.toLowerCase() === normClub.toLowerCase()) {
          return formatResult(rule);
        }
      }
      continue;
    }

    if (normCategory === "ACADEMIC") {
      if (rule.matchDepartment) {
        if (rule.matchDepartment.toLowerCase() === student.department.toLowerCase()) {
          return formatResult(rule);
        }
      }
      continue;
    }

    // Generic match (MESS, FACILITY, ADMINISTRATIVE with no narrow criteria)
    if (!rule.matchDepartment && !rule.matchHostel && !rule.matchClub && !rule.matchGender) {
      return formatResult(rule);
    }
  }

  // 3. Deterministic fallback: Prefer active WEBMASTER first, then SUPER_ADMIN, ADMIN, Registrar
  const staffSelect = {
    id: true,
    fullName: true,
    designation: true,
    department: true,
    email: true,
  } as const;

  let fallbackStaff = await prisma.staff.findFirst({
    where: { role: "WEBMASTER", status: "ACTIVE" },
    select: staffSelect,
  });
  let fallbackTag = "WEBMASTER_FALLBACK";

  if (!fallbackStaff) {
    fallbackStaff = await prisma.staff.findFirst({
      where: { role: "SUPER_ADMIN", status: "ACTIVE" },
      select: staffSelect,
    });
    fallbackTag = "SUPER_ADMIN_FALLBACK";
  }

  if (!fallbackStaff) {
    fallbackStaff = await prisma.staff.findFirst({
      where: { role: "ADMIN", status: "ACTIVE" },
      select: staffSelect,
    });
    fallbackTag = "ADMIN_FALLBACK";
  }

  if (!fallbackStaff) {
    fallbackStaff = await prisma.staff.findFirst({
      where: {
        OR: [
          { designation: { contains: "Registrar", mode: "insensitive" } },
          { designation: { contains: "Admin", mode: "insensitive" } },
        ],
        status: "ACTIVE",
      },
      select: staffSelect,
    });
    fallbackTag = "CENTRAL_ADMIN_FALLBACK";
  }

  if (!fallbackStaff) {
    throw new Error("System configuration error: No administrative authority available for routing.");
  }

  return {
    assignedStaffId: fallbackStaff.id,
    routingTag: fallbackTag,
    assignedStaff: fallbackStaff,
  };
}

function formatResult(rule: any): RoutingResolution {
  return {
    assignedStaffId: rule.assignedStaff.id,
    routingTag: rule.routingTag,
    assignedStaff: {
      id: rule.assignedStaff.id,
      fullName: rule.assignedStaff.fullName,
      designation: rule.assignedStaff.designation,
      department: rule.assignedStaff.department,
      email: rule.assignedStaff.email,
    },
  };
}