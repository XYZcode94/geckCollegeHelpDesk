import { getAuthorizedStaff } from "@/lib/authorization";
import { getUnifiedAdminSession } from "@/lib/auth";

export async function canManageFaculty(): Promise<boolean> {
  const adminSession = await getUnifiedAdminSession();
  if (adminSession) {
    return true;
  }

  const staffAuth = await getAuthorizedStaff();
  return ["ADMIN", "SUPER_ADMIN", "WEBMASTER"].includes(
    String(staffAuth?.session.role || "").toUpperCase()
  );
}
