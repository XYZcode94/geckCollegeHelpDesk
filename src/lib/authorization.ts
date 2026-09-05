import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { verifyStaffSession, type StaffRoleType, type StaffSession } from "@/lib/auth";

// ============================================================
// Granular Permission Matrix
// ============================================================

export type Permission =
  // Profile & Common
  | "profile.view"
  | "profile.update"

  // Department & Faculty
  | "department.view"
  | "department.manage"
  | "faculty.view"
  | "faculty.assign"

  // Timetable & Academic
  | "timetable.view"
  | "timetable.manage"
  | "classes.view"

  // Complaints & Help Desk
  | "complaints.view"
  | "complaints.manage"
  | "complaints.resolve"

  // Hostel Management
  | "hostel.view"
  | "hostel.manage"

  // Library Management
  | "library.books.view"
  | "library.books.manage"
  | "library.transactions.manage"

  // Notices & Campus Status
  | "notices.publish"
  | "notices.delete"
  | "campus.status.manage";

export const ROLE_PERMISSIONS: Record<StaffRoleType, Permission[]> = {
  WEBMASTER: [
    "profile.view",
    "profile.update",
    "department.view",
    "department.manage",
    "timetable.view",
    "timetable.manage",
    "hostel.view",
    "hostel.manage",
    "notices.publish",
    "notices.delete",
    "campus.status.manage",
  ],
  HOD: [
    "profile.view",
    "profile.update",
    "department.view",
    "department.manage",
    "faculty.view",
    "faculty.assign",
    "timetable.view",
    "timetable.manage",
    "complaints.view",
    "complaints.manage",
    "complaints.resolve",
    "notices.publish",
  ],
  FACULTY: [
    "profile.view",
    "profile.update",
    "classes.view",
    "timetable.view",
    "complaints.view",
    "notices.publish",
  ],
  LAB_ASSISTANT: [
    "profile.view",
    "classes.view",
    "complaints.view",
  ],
  HOSTEL_INCHARGE: [
    "profile.view",
    "hostel.view",
    "hostel.manage",
    "complaints.view",
    "complaints.manage",
    "complaints.resolve",
  ],
  WARDEN: [
    "profile.view",
    "hostel.view",
    "hostel.manage",
    "complaints.view",
    "complaints.manage",
    "complaints.resolve",
  ],
  MESS_INCHARGE: [
    "profile.view",
    "hostel.view",
    "complaints.view",
    "complaints.manage",
    "complaints.resolve",
  ],
  LIBRARIAN: [
    "profile.view",
    "library.books.view",
    "library.books.manage",
    "library.transactions.manage",
    "complaints.view",
    "complaints.manage",
    "complaints.resolve",
  ],
  REGISTRAR: [
    "profile.view",
    "profile.update",
    "department.view",
    "faculty.view",
    "complaints.view",
    "complaints.manage",
    "notices.publish",
    "notices.delete",
    "campus.status.manage",
  ],
  DEAN: [
    "profile.view",
    "profile.update",
    "department.view",
    "faculty.view",
    "complaints.view",
    "complaints.manage",
    "notices.publish",
    "notices.delete",
  ],
  ACCOUNTANT: [
    "profile.view",
    "complaints.view",
  ],
  ACCOUNTANT_CLERK: [
    "profile.view",
    "complaints.view",
  ],
  CLERK: [
    "profile.view",
    "complaints.view",
  ],
  GUARD: [
    "profile.view",
  ],
  OTHER: [
    "profile.view",
  ],
  STAFF: [
    "profile.view",
    "complaints.view",
  ],
  ADMIN: [
    "profile.view",
    "profile.update",
    "department.view",
    "department.manage",
    "faculty.view",
    "faculty.assign",
    "timetable.view",
    "timetable.manage",
    "classes.view",
    "complaints.view",
    "complaints.manage",
    "complaints.resolve",
    "hostel.view",
    "hostel.manage",
    "library.books.view",
    "library.books.manage",
    "library.transactions.manage",
    "notices.publish",
    "notices.delete",
    "campus.status.manage",
  ],
};

// ============================================================
// Server-Side Authorization Resolver
// ============================================================

export interface AuthorizedStaffContext {
  session: StaffSession;
  permissions: Permission[];
  primaryDepartmentId: string | null;
  sharedDepartmentIds: string[];
  isHOD: boolean;
}

/**
 * Validates the caller session against live database state.
 * Returns null if the token is invalid or the account is deactivated.
 */
export async function getAuthorizedStaff(): Promise<AuthorizedStaffContext | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;
  const session = await verifyStaffSession(token);

  if (!session) return null;

  // Verify against live database to detect instant suspensions or role alterations
  const staff = await prisma.staff.findUnique({
    where: { id: session.staffId },
    select: {
      id: true,
      role: true,
      status: true,
      primaryDepartmentId: true,
      headedDepartment: { select: { id: true } },
      facultyDepartments: { select: { departmentId: true } },
    },
  });

  if (!staff || staff.status !== "ACTIVE") return null;

  const permissions = ROLE_PERMISSIONS[staff.role as StaffRoleType] || [];
  const sharedDepartmentIds = staff.facultyDepartments.map((fd) => fd.departmentId);

  return {
    session,
    permissions,
    primaryDepartmentId: staff.primaryDepartmentId,
    sharedDepartmentIds,
    isHOD: Boolean(staff.headedDepartment),
  };
}

/**
 * Guard utility for Route Handlers and Server Actions.
 * Throws or returns an error object if criteria are not met.
 */
export async function requireAuthorization(options: {
  allowedRoles?: StaffRoleType[];
  requiredPermissions?: Permission[];
  departmentId?: string;
}): Promise<AuthorizedStaffContext> {
  const auth = await getAuthorizedStaff();

  if (!auth) {
    throw new Error("UNAUTHORIZED");
  }

  // Role validation
  if (options.allowedRoles && !options.allowedRoles.includes(auth.session.role)) {
    throw new Error("FORBIDDEN_ROLE");
  }

  // Permission validation
  if (options.requiredPermissions) {
    const hasAllPermissions = options.requiredPermissions.every((perm) =>
      auth.permissions.includes(perm)
    );
    if (!hasAllPermissions) {
      throw new Error("FORBIDDEN_PERMISSION");
    }
  }

  // Department scope check (if resource is department-scoped)
  if (options.departmentId) {
    const hasDeptAccess =
      auth.session.role === "ADMIN" ||
      auth.primaryDepartmentId === options.departmentId ||
      auth.sharedDepartmentIds.includes(options.departmentId);

    if (!hasDeptAccess) {
      throw new Error("FORBIDDEN_DEPARTMENT_SCOPE");
    }
  }

  return auth;
}