import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { getBearerToken, getJwtSecret } from "@/lib/auth";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = ["WEBMASTER", "ADMIN", "SUPER_ADMIN"];

// Dual-fallback auth validator (supports both staff_session and admin_session)
async function checkWebmasterAccess() {
  // 1. Try standard authorized staff helper
  try {
    const auth = await getAuthorizedStaff();
    if (auth && ALLOWED_ROLES.includes(String(auth.session.role).toUpperCase())) {
      return auth.session;
    }
  } catch {
    // Fall through to manual cookie inspection
  }

  // 2. Direct inspection of staff_session, admin_session cookies, or Bearer token
  const cookieStore = await cookies();
  const staffToken = cookieStore.get("staff_session")?.value;
  const adminToken = cookieStore.get("admin_session")?.value;
  const bearerToken = await getBearerToken();
  const token = staffToken || adminToken || bearerToken;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const role = String(payload.role || "").toUpperCase();
    if (ALLOWED_ROLES.includes(role)) {
      return payload;
    }
    return null;
  } catch {
    return null;
  }
}

// -------------------------------------------------------------
// GET: Fetch all departments with HOD & public profile info
// -------------------------------------------------------------
export async function GET() {
  try {
    const session = await checkWebmasterAccess();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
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
    console.error("Webmaster Departments GET Error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error." },
      { status: 500 }
    );
  }
}

// -------------------------------------------------------------
// POST: Create a new academic or operational department
// -------------------------------------------------------------
export async function POST(req: Request) {
  try {
    const session = await checkWebmasterAccess();
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Forbidden: Webmaster privileges required." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body?.name?.trim() || !body?.code?.trim()) {
      return NextResponse.json(
        { success: false, message: "Department name and code are required." },
        { status: 400 }
      );
    }

    const cleanCode = String(body.code).trim().toUpperCase();
    const cleanName = String(body.name).trim();

    // Prevent duplicate codes or names
    const existing = await prisma.department.findFirst({
      where: {
        OR: [
          { code: { equals: cleanCode, mode: "insensitive" } },
          { name: { equals: cleanName, mode: "insensitive" } },
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message:
            existing.code.toUpperCase() === cleanCode
              ? `Department code '${cleanCode}' is already registered.`
              : `Department name '${cleanName}' already exists.`,
        },
        { status: 409 }
      );
    }

    const department = await prisma.department.create({
      data: {
        code: cleanCode,
        name: cleanName,
        description: body.description?.trim() || null,
      },
    });

    return NextResponse.json(
      { success: true, message: "Department created successfully.", department },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Webmaster Departments POST Error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to create department." },
      { status: 500 }
    );
  }
}

// -------------------------------------------------------------
// PUT: Upsert DepartmentProfile details
// -------------------------------------------------------------
export async function PUT(req: Request) {
  try {
    const session = await checkWebmasterAccess();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body?.departmentId) {
      return NextResponse.json(
        { success: false, message: "Department ID is required." },
        { status: 400 }
      );
    }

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

    const departmentExists = await prisma.department.findUnique({
      where: { id: departmentId },
      select: { id: true },
    });

    if (!departmentExists) {
      return NextResponse.json(
        { success: false, message: "Target department does not exist." },
        { status: 404 }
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
        bannerImage: bannerImage ? String(bannerImage).trim() : null,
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
        bannerImage: bannerImage ? String(bannerImage).trim() : null,
      },
    });

    return NextResponse.json({ success: true, profile }, { status: 200 });
  } catch (error: any) {
    console.error("Webmaster Departments PUT Error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error." },
      { status: 500 }
    );
  }
}