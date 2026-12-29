import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { getBearerToken, verifyStaffSession, type StaffRoleType, type StaffSession } from "@/lib/auth";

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
  | "academic-calendar.view"
  | "academic-calendar.manage"
  | "gallery.view"
  | "gallery.manage"
  | "sports-society.manage"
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
  | "campus.status.manage"

  // System Administration
  | "system.admin";

const ALL_PERMISSIONS: Permission[] = [
  "profile.view",
  "profile.update",
  "department.view",
  "department.manage",
  "faculty.view",
  "faculty.assign",
  "timetable.view",
  "timetable.manage",
  "academic-calendar.view",
  "academic-calendar.manage",
  "gallery.view",
  "gallery.manage",
  "sports-society.manage",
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
  "system.admin",
];

export const ROLE_PERMISSIONS: Record<StaffRoleType, Permission[]> = {
  SUPER_ADMIN: ALL_PERMISSIONS,
  ADMIN: ALL_PERMISSIONS,
  WEBMASTER: [
    "profile.view",
    "profile.update",
    "department.view",
    "department.manage",
    "timetable.view",
    "timetable.manage",
    "academic-calendar.view",
    "academic-calendar.manage",
    "gallery.view",
    "gallery.manage",
    "sports-society.manage",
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
};

// ============================================================
// Server-Side Authorization Resolver
// ============================================================

export interface AuthorizedStaffContext {
  session: StaffSession;
  permissions: Permission[];
  primaryDepartmentId: string | null;
  sharedDepartmentIds: string[];
  hostelScope: string | null;
  isHOD: boolean;
}

/**
 * Validates the caller session against live database state.
 * Returns null if the token is invalid or the account is deactivated.
 */
export async function getAuthorizedStaff(): Promise<AuthorizedStaffContext | null> {
  let token: string | undefined;
  try {
    const cookieStore = await cookies();
    token = cookieStore.get("staff_session")?.value || (await getBearerToken()) || undefined;
  } catch {
    token = (await getBearerToken()) || undefined;
  }
  const session = await verifyStaffSession(token);

  if (!session) return null;

  // Verify against live database to catch immediate suspensions or role alterations
  const staff = await prisma.staff.findUnique({
    where: { id: session.staffId },
    select: {
      id: true,
      role: true,
      status: true,
      hostelScope: true,
      primaryDepartmentId: true,
      headedDepartment: { select: { id: true } },
      facultyDepartments: { select: { departmentId: true } },
    },
  });

  if (!staff || staff.status !== "ACTIVE") return null;

  const permissions = ROLE_PERMISSIONS[staff.role as StaffRoleType] || [];
  const sharedDepartmentIds = staff.facultyDepartments.map((fd) => fd.departmentId);

  return {
    session: {
      ...session,
      role: staff.role as StaffRoleType,
      hostelScope: staff.hostelScope || undefined,
    },
    permissions,
    primaryDepartmentId: staff.primaryDepartmentId,
    sharedDepartmentIds,
    hostelScope: staff.hostelScope || null,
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
  hostelName?: string;
}): Promise<AuthorizedStaffContext> {
  const auth = await getAuthorizedStaff();

  if (!auth) {
    throw new Error("UNAUTHORIZED");
  }

  const isSuperAdmin = auth.session.role === "SUPER_ADMIN" || auth.session.role === "ADMIN";

  // Role validation
  if (options.allowedRoles && !options.allowedRoles.includes(auth.session.role) && !isSuperAdmin) {
    throw new Error("FORBIDDEN_ROLE");
  }

  // Permission validation
  if (options.requiredPermissions && !isSuperAdmin) {
    const hasAllPermissions = options.requiredPermissions.every((perm) =>
      auth.permissions.includes(perm)
    );
    if (!hasAllPermissions) {
      throw new Error("FORBIDDEN_PERMISSION");
    }
  }

  // Department scope check
  if (options.departmentId && !isSuperAdmin) {
    const hasDeptAccess =
      auth.primaryDepartmentId === options.departmentId ||
      auth.sharedDepartmentIds.includes(options.departmentId);

    if (!hasDeptAccess) {
      throw new Error("FORBIDDEN_DEPARTMENT_SCOPE");
    }
  }

  // Hostel scope check
  if (options.hostelName && !isSuperAdmin) {
    const hasHostelAccess =
      auth.hostelScope &&
      options.hostelName.toLowerCase().includes(auth.hostelScope.toLowerCase());

    if (!hasHostelAccess) {
      throw new Error("FORBIDDEN_HOSTEL_SCOPE");
    }
  }

  return auth;
}