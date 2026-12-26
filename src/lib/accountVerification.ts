import { NextRequest } from "next/server";
import { getUnifiedAdminSession } from "@/lib/auth";
import { getAuthorizedStaff } from "@/lib/authorization";

export const VERIFICATION_ADMIN_ROLES = new Set([
  "WEBMASTER",
  "ADMIN",
  "SUPER_ADMIN",
]);

export const STUDENT_OFFICIAL_FIELDS = [
  { key: "fullName", label: "Full Name" },
  { key: "regNo", label: "Registration No." },
  { key: "rollNo", label: "Roll No." },
  { key: "email", label: "Email Address" },
  { key: "phone", label: "Phone Number" },
  { key: "gender", label: "Gender" },
  { key: "department", label: "Department" },
  { key: "admissionType", label: "Admission Type" },
  { key: "admissionYear", label: "Admission Year" },
  { key: "currentSemester", label: "Semester" },
  { key: "residenceType", label: "Residence Type" },
  { key: "hostelName", label: "Hostel Name" },
  { key: "roomNumber", label: "Room Number" },
] as const;

export const STAFF_OFFICIAL_FIELDS = [
  { key: "fullName", label: "Full Name" },
  { key: "employeeId", label: "Employee ID" },
  { key: "department", label: "Department" },
  { key: "designation", label: "Designation" },
  { key: "phone", label: "Phone Number" },
  { key: "employmentType", label: "Employment Type" },
] as const;

export type VerificationActor = {
  id: string;
  name: string;
  role: string;
  isAdmin: boolean;
};

export type VerificationAuthResult =
  | { authorized: true; actor: VerificationActor }
  | { authorized: false; status: 401 | 403; message: string };

/**
 * Resolves who can review/verify accounts:
 * - WEBMASTER / ADMIN / SUPER_ADMIN have full access (including assigning verifiers).
 * - Any other active staff member can access ONLY records assigned to them via `assignedVerifierId`.
 */
export async function resolveVerificationActor(
  request: Request | NextRequest
): Promise<VerificationAuthResult> {
  const auth = await getAuthorizedStaff();
  if (auth) {
    const roleUpper = auth.session.role.toUpperCase();
    const isAdmin = VERIFICATION_ADMIN_ROLES.has(roleUpper);
    return {
      authorized: true,
      actor: {
        id: auth.session.staffId,
        name: auth.session.fullName,
        role: roleUpper,
        isAdmin,
      },
    };
  }

  const adminPayload = await getUnifiedAdminSession(request);
  if (adminPayload) {
    const roleUpper = adminPayload.role.toUpperCase();
    if (VERIFICATION_ADMIN_ROLES.has(roleUpper)) {
      return {
        authorized: true,
        actor: {
          id: adminPayload.id || "SUPER_ADMIN",
          name: adminPayload.fullName || "System Administrator",
          role: roleUpper,
          isAdmin: true,
        },
      };
    }
  }

  return {
    authorized: false,
    status: 401,
    message: "Unauthorized: Webmaster or authorized verifier sign-in required.",
  };
}
