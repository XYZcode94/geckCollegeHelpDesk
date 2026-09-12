import { NextResponse } from "next/server";
import { getAuthorizedStaff } from "@/lib/authorization";
import prisma from "@/lib/prisma";

const ALLOWED_ROLES = ["WEBMASTER", "ADMIN", "SUPER_ADMIN"];

async function checkWebmasterAccess() {
  const auth = await getAuthorizedStaff();
  if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
    return null;
  }
  return auth;
}

// GET: Fetch clubs, hostel facility records, and mess schedules
export async function GET() {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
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
  } catch (error) {
    console.error("Webmaster Campus GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

// POST: Create club
export async function POST(req: Request) {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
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

    if (!name?.trim() || !slug?.trim() || !category?.trim() || !description?.trim()) {
      return NextResponse.json(
        { success: false, message: "Name, Slug, Category, and Description are required." },
        { status: 400 }
      );
    }

    const sanitizedSlug = String(slug).trim().toLowerCase();

    const existingSlug = await prisma.campusClub.findUnique({
      where: { slug: sanitizedSlug },
      select: { id: true },
    });

    if (existingSlug) {
      return NextResponse.json(
        { success: false, message: `Club with slug '${sanitizedSlug}' already registered.` },
        { status: 409 }
      );
    }

    const club = await prisma.campusClub.create({
      data: {
        name: String(name).trim(),
        slug: sanitizedSlug,
        category: String(category).trim(),
        description: String(description).trim(),
        bannerImage: bannerImage ? String(bannerImage).trim() : null,
        facultyLead: facultyLead ? String(facultyLead).trim() : null,
        studentLead: studentLead ? String(studentLead).trim() : null,
        contactMail: contactMail ? String(contactMail).trim().toLowerCase() : null,
        joinUrl: joinUrl ? String(joinUrl).trim() : null,
        achievements: achievements ? String(achievements).trim() : null,
        isActive: Boolean(isActive),
      },
    });

    return NextResponse.json({ success: true, club }, { status: 201 });
  } catch (error) {
    console.error("Webmaster Campus POST Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

// PUT: Upsert or Update (Clubs, Hostel Details, or Mess Menus)
export async function PUT(req: Request) {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const body = await req.json();

    if (type === "club") {
      const id = searchParams.get("id");
      if (!id) {
        return NextResponse.json({ success: false, message: "Club ID is required." }, { status: 400 });
      }

      const existingClub = await prisma.campusClub.findUnique({ where: { id }, select: { id: true } });
      if (!existingClub) {
        return NextResponse.json({ success: false, message: "Club not found." }, { status: 404 });
      }

      const updatedClub = await prisma.campusClub.update({
        where: { id },
        data: {
          name: body.name !== undefined ? String(body.name).trim() : undefined,
          slug: body.slug !== undefined ? String(body.slug).trim().toLowerCase() : undefined,
          category: body.category !== undefined ? String(body.category).trim() : undefined,
          description: body.description !== undefined ? String(body.description).trim() : undefined,
          bannerImage: body.bannerImage !== undefined ? (body.bannerImage ? String(body.bannerImage).trim() : null) : undefined,
          facultyLead: body.facultyLead !== undefined ? (body.facultyLead ? String(body.facultyLead).trim() : null) : undefined,
          studentLead: body.studentLead !== undefined ? (body.studentLead ? String(body.studentLead).trim() : null) : undefined,
          contactMail: body.contactMail !== undefined ? (body.contactMail ? String(body.contactMail).trim().toLowerCase() : null) : undefined,
          joinUrl: body.joinUrl !== undefined ? (body.joinUrl ? String(body.joinUrl).trim() : null) : undefined,
          achievements: body.achievements !== undefined ? (body.achievements ? String(body.achievements).trim() : null) : undefined,
          isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
        },
      });

      return NextResponse.json({ success: true, club: updatedClub }, { status: 200 });
    }

    if (type === "hostel") {
      const { hostelCode, overview, amenities, roomTypes, feeStructure, ruleBookUrl } = body;
      if (!hostelCode?.trim() || !overview?.trim() || !amenities) {
        return NextResponse.json(
          { success: false, message: "Hostel Code, Overview, and Amenities are required." },
          { status: 400 }
        );
      }

      const hostelDetail = await prisma.hostelFacilityDetail.upsert({
        where: { hostelCode: String(hostelCode).trim().toUpperCase() },
        update: {
          overview: String(overview).trim(),
          amenities,
          roomTypes: roomTypes || undefined,
          feeStructure: feeStructure || undefined,
          ruleBookUrl: ruleBookUrl ? String(ruleBookUrl).trim() : undefined,
        },
        create: {
          hostelCode: String(hostelCode).trim().toUpperCase(),
          overview: String(overview).trim(),
          amenities,
          roomTypes: roomTypes || undefined,
          feeStructure: feeStructure || undefined,
          ruleBookUrl: ruleBookUrl ? String(ruleBookUrl).trim() : null,
          images: [],
        },
      });

      return NextResponse.json({ success: true, hostel: hostelDetail }, { status: 200 });
    }

    if (type === "mess") {
      const { hostelCode, dayOfWeek, breakfast, lunch, snacks, dinner, specialNote } = body;
      if (!hostelCode?.trim() || !dayOfWeek || !breakfast?.trim() || !lunch?.trim() || !dinner?.trim()) {
        return NextResponse.json(
          { success: false, message: "Hostel Code, Day, Breakfast, Lunch, and Dinner are required." },
          { status: 400 }
        );
      }

      const normalizedCode = String(hostelCode).trim().toUpperCase();

      const messMenu = await prisma.messMenu.upsert({
        where: {
          hostelCode_dayOfWeek: {
            hostelCode: normalizedCode,
            dayOfWeek,
          },
        },
        update: {
          breakfast: String(breakfast).trim(),
          lunch: String(lunch).trim(),
          snacks: snacks ? String(snacks).trim() : null,
          dinner: String(dinner).trim(),
          specialNote: specialNote ? String(specialNote).trim() : null,
        },
        create: {
          hostelCode: normalizedCode,
          dayOfWeek,
          breakfast: String(breakfast).trim(),
          lunch: String(lunch).trim(),
          snacks: snacks ? String(snacks).trim() : null,
          dinner: String(dinner).trim(),
          specialNote: specialNote ? String(specialNote).trim() : null,
        },
      });

      return NextResponse.json({ success: true, messMenu }, { status: 200 });
    }

    return NextResponse.json({ success: false, message: "Invalid type specified. Expected 'club', 'hostel', or 'mess'." }, { status: 400 });
  } catch (error) {
    console.error("Webmaster Campus PUT Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

// DELETE: Remove club profile
export async function DELETE(req: Request) {
  try {
    const auth = await checkWebmasterAccess();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Club ID is required." }, { status: 400 });
    }

    const existingClub = await prisma.campusClub.findUnique({ where: { id }, select: { id: true } });
    if (!existingClub) {
      return NextResponse.json({ success: false, message: "Club not found." }, { status: 404 });
    }

    await prisma.campusClub.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Club deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Campus DELETE Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}