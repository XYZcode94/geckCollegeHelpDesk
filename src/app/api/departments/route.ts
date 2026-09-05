import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const departments = await prisma.department.findMany({
      include: {
        hod: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
        publicProfile: true,
      },
      orderBy: { code: "asc" },
    });

    return NextResponse.json({ success: true, departments }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch departments" },
      { status: 500 }
    );
  }
}