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

// GET: Fetch clubs, hostel facility records, and mess schedules
export async function GET() {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const [clubs, hostels, messMenus, registeredHostels] = await Promise.all([
      prisma.campusClub.findMany({
        orderBy: [{ category: "asc" }, { name: "asc" }],
      }),
      prisma.hostelFacilityDetail.findMany({
        orderBy: { hostelCode: "asc" },
      }),
      prisma.messMenu.findMany({
        orderBy: [{ hostelCode: "asc" }, { dayOfWeek: "asc" }],
      }),
      prisma.hostel.findMany({
        select: { code: true },
        orderBy: { code: "asc" },
      }),
    ]);

    const hostelCodes = registeredHostels.map((h) => h.code);

    return NextResponse.json(
      {
        success: true,
        clubs,
        hostels,
        messMenus,
        hostelCodes: hostelCodes.length > 0 ? hostelCodes : ["BH-1", "GH-1"],
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

// POST: Create club
export async function POST(req: Request) {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      slug,
      category,
      description,
      bannerImage,
      facultyLead,
      studentLead,
      contactMail,
      joinUrl,
      achievements,
      isActive,
    } = body;

    if (!name || !slug || !category || !description) {
      return NextResponse.json(
        { success: false, message: "Name, Slug, Category, and Description are required." },
        { status: 400 }
      );
    }

    const existingSlug = await prisma.campusClub.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (existingSlug) {
      return NextResponse.json(
        { success: false, message: `Club with slug '${slug}' already registered.` },
        { status: 409 }
      );
    }

    const club = await prisma.campusClub.create({
      data: {
        name: String(name).trim(),
        slug: String(slug).trim().toLowerCase(),
        category: String(category).trim(),
        description: String(description).trim(),
        bannerImage: bannerImage || null,
        facultyLead: facultyLead ? String(facultyLead).trim() : null,
        studentLead: studentLead ? String(studentLead).trim() : null,
        contactMail: contactMail ? String(contactMail).trim().toLowerCase() : null,
        joinUrl: joinUrl ? String(joinUrl).trim() : null,
        achievements: achievements ? String(achievements).trim() : null,
        isActive: Boolean(isActive),
      },
    });

    return NextResponse.json({ success: true, club }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

// PUT: Upsert or Update (Clubs, Hostel Details, or Mess Menus)
export async function PUT(req: Request) {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type"); // "club" | "hostel" | "mess"
    const body = await req.json();

    if (type === "club") {
      const id = searchParams.get("id");
      if (!id) {
        return NextResponse.json({ success: false, message: "Club ID required." }, { status: 400 });
      }

      const updatedClub = await prisma.campusClub.update({
        where: { id },
        data: {
          name: body.name,
          slug: body.slug,
          category: body.category,
          description: body.description,
          bannerImage: body.bannerImage,
          facultyLead: body.facultyLead,
          studentLead: body.studentLead,
          contactMail: body.contactMail,
          joinUrl: body.joinUrl,
          achievements: body.achievements,
          isActive: body.isActive,
        },
      });
      return NextResponse.json({ success: true, club: updatedClub }, { status: 200 });
    }

    if (type === "hostel") {
      const { hostelCode, overview, amenities, roomTypes, feeStructure, ruleBookUrl } = body;
      if (!hostelCode || !overview || !amenities) {
        return NextResponse.json(
          { success: false, message: "Hostel Code, Overview, and Amenities are required." },
          { status: 400 }
        );
      }

      const hostelDetail = await prisma.hostelFacilityDetail.upsert({
        where: { hostelCode },
        update: {
          overview,
          amenities,
          roomTypes,
          feeStructure,
          ruleBookUrl,
        },
        create: {
          hostelCode,
          overview,
          amenities,
          roomTypes,
          feeStructure,
          ruleBookUrl,
          images: [],
        },
      });

      return NextResponse.json({ success: true, hostel: hostelDetail }, { status: 200 });
    }

    if (type === "mess") {
      const { hostelCode, dayOfWeek, breakfast, lunch, snacks, dinner, specialNote } = body;
      if (!hostelCode || !dayOfWeek || !breakfast || !lunch || !dinner) {
        return NextResponse.json(
          { success: false, message: "Hostel, Day, Breakfast, Lunch, and Dinner are required." },
          { status: 400 }
        );
      }

      const messMenu = await prisma.messMenu.upsert({
        where: {
          hostelCode_dayOfWeek: {
            hostelCode,
            dayOfWeek,
          },
        },
        update: {
          breakfast,
          lunch,
          snacks,
          dinner,
          specialNote,
        },
        create: {
          hostelCode,
          dayOfWeek,
          breakfast,
          lunch,
          snacks,
          dinner,
          specialNote,
        },
      });

      return NextResponse.json({ success: true, messMenu }, { status: 200 });
    }

    return NextResponse.json({ success: false, message: "Invalid type specified." }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

// DELETE: Remove club profile
export async function DELETE(req: Request) {
  try {
    const session = await verifyWebmasterAuth();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "ID is required." }, { status: 400 });
    }

    await prisma.campusClub.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Club deleted." }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}