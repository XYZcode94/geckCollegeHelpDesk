import { getAuthorizedStaff } from "@/lib/authorization";
import { getUnifiedAdminSession } from "@/lib/auth";

export interface DirectoryActor {
  id: string;
  email?: string;
  role: string;
}

export async function getDirectoryActor(req?: Request): Promise<DirectoryActor | null> {
  const adminSession = await getUnifiedAdminSession(req);
  if (adminSession) {
    return {
      id: adminSession.id,
      email: adminSession.email,
      role: adminSession.role,
    };
  }

  const staffAuth = await getAuthorizedStaff();
  const role = String(staffAuth?.session.role || "").toUpperCase();
  if (staffAuth && ["ADMIN", "SUPER_ADMIN", "WEBMASTER"].includes(role)) {
    return {
      id: staffAuth.session.staffId || staffAuth.session.id,
      email: staffAuth.session.email,
      role,
    };
  }

  return null;
}

export async function canManageFaculty(req?: Request): Promise<boolean> {
  return Boolean(await getDirectoryActor(req));
}
