import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

async function verifyWebmasterAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;
  if (!token) return null;

  const session = await verifyStaffSession(token);
  if (!session || (session.role !== "WEBMASTER" && session.role !== "ADMIN")) {
    return null;
  }
  return session;
}

// GET: Fetch all departments with their HOD & publicProfile relations
export async function GET() {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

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
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

// PUT: Upsert DepartmentProfile
export async function PUT(req: Request) {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      departmentId,
      hodName,
      hodEmail,
      hodPhone,
      hodMessage,
      labOverview,
      facilities,
      placementStats,
      achievements,
      clubActivities,
      bannerImage,
    } = body;

    if (!departmentId) {
      return NextResponse.json(
        { success: false, message: "Department ID is required." },
        { status: 400 }
      );
    }

    const profile = await prisma.departmentProfile.upsert({
      where: { departmentId },
      update: {
        hodName: hodName ? String(hodName).trim() : null,
        hodEmail: hodEmail ? String(hodEmail).trim().toLowerCase() : null,
        hodPhone: hodPhone ? String(hodPhone).trim() : null,
        hodMessage: hodMessage ? String(hodMessage).trim() : null,
        labOverview: labOverview ? String(labOverview).trim() : null,
        facilities: facilities ? String(facilities).trim() : null,
        placementStats: placementStats ? String(placementStats).trim() : null,
        achievements: achievements ? String(achievements).trim() : null,
        clubActivities: clubActivities ? String(clubActivities).trim() : null,
        bannerImage: bannerImage || null,
      },
      create: {
        departmentId,
        hodName: hodName ? String(hodName).trim() : null,
        hodEmail: hodEmail ? String(hodEmail).trim().toLowerCase() : null,
        hodPhone: hodPhone ? String(hodPhone).trim() : null,
        hodMessage: hodMessage ? String(hodMessage).trim() : null,
        labOverview: labOverview ? String(labOverview).trim() : null,
        facilities: facilities ? String(facilities).trim() : null,
        placementStats: placementStats ? String(placementStats).trim() : null,
        achievements: achievements ? String(achievements).trim() : null,
        clubActivities: clubActivities ? String(clubActivities).trim() : null,
        bannerImage: bannerImage || null,
      },
    });

    return NextResponse.json({ success: true, profile }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}