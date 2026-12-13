import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = ["REGISTRAR", "CLERK", "DEAN", "ADMIN", "SUPER_ADMIN"];

export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query")?.trim();

    const where = query
      ? {
          OR: [
            { fullName: { contains: query, mode: "insensitive" as const } },
            { rollNo: { contains: query, mode: "insensitive" as const } },
            { regNo: { contains: query, mode: "insensitive" as const } },
            { department: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {};

    const students = await prisma.student.findMany({
      where,
      select: {
        id: true,
        rollNo: true,
        regNo: true,
        fullName: true,
        email: true,
        phone: true,
        department: true,
        branch: true,
        currentSemester: true,
        admissionType: true,
        admissionYear: true,
        status: true,
        residenceType: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 250,
    });

    return NextResponse.json({ success: true, data: students });
  } catch (error) {
    console.error("Registrar Students GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load student directory." },
      { status: 500 }
    );
  }
}
