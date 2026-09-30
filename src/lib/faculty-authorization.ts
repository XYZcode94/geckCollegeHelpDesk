import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { getJwtSecret } from "@/lib/auth";

export async function canManageFaculty(): Promise<boolean> {
  const cookieStore = await cookies();
  const adminToken = cookieStore.get("admin_session")?.value;

  if (adminToken) {
    const key = getJwtSecret();
    let adminPayload;
    try {
      const result = await jwtVerify(adminToken, key, {
        algorithms: ["HS256"],
      });
      adminPayload = result.payload;
    } catch {
      adminPayload = null;
    }

    const role = String(adminPayload?.role || "").toUpperCase();
    if (adminPayload && ["ADMIN", "SUPER_ADMIN"].includes(role) && typeof adminPayload.id === "string") {
      const activeAdmin = await prisma.staff.findFirst({
        where: {
          id: adminPayload.id,
          role: { in: ["ADMIN", "SUPER_ADMIN"] },
          status: "ACTIVE",
        },
        select: { id: true },
      });
      if (activeAdmin) return true;
    }
  }

  const staffAuth = await getAuthorizedStaff();
  return ["ADMIN", "SUPER_ADMIN", "WEBMASTER"].includes(
    String(staffAuth?.session.role || "").toUpperCase()
  );
}
