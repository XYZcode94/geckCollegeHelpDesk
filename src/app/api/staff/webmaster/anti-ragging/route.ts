import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

const ALLOWED_ROLES = ["WEBMASTER", "ADMIN", "SUPER_ADMIN"];

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 403 }
      );
    }

    const [config, allFaculty] = await Promise.all([
      prisma.antiRaggingConfig.findUnique({
        where: { id: "default" },
        include: {
          members: {
            include: {
              faculty: {
                include: {
                  department: true,
                  staff: true,
                },
              },
            },
            orderBy: { order: "asc" },
          },
        },
      }),
      prisma.facultyMember.findMany({
        select: {
          id: true,
          fullName: true,
          email: true,
          defaultPhotoUrl: true,
          designation: true,
        },
        orderBy: { fullName: "asc" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      config: config || null,
      allFaculty: allFaculty || [],
    });
  } catch (error) {
    console.error("Anti-Ragging Config GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { headerTitle, headerSubtitle, sheBoxUrl, statutoryNotice, members } = body;

    // 1. Upsert header config
    const updated = await prisma.antiRaggingConfig.upsert({
      where: { id: "default" },
      update: {
        headerTitle: headerTitle !== undefined ? String(headerTitle).trim() : undefined,
        headerSubtitle: headerSubtitle !== undefined ? String(headerSubtitle).trim() : undefined,
        sheBoxUrl: sheBoxUrl !== undefined ? String(sheBoxUrl).trim() : undefined,
        statutoryNotice: statutoryNotice !== undefined ? String(statutoryNotice).trim() : undefined,
      },
      create: {
        id: "default",
        headerTitle: headerTitle ? String(headerTitle).trim() : "",
        headerSubtitle: headerSubtitle ? String(headerSubtitle).trim() : "",
        sheBoxUrl: sheBoxUrl ? String(sheBoxUrl).trim() : "",
        statutoryNotice: statutoryNotice ? String(statutoryNotice).trim() : "",
      },
    });

    // 2. Relational child table sync
    if (Array.isArray(members)) {
      await prisma.antiRaggingMember.deleteMany({
        where: { configId: "default" },
      });

      // Pre-fetch a fallback department ID to satisfy Prisma foreign key constraints
      const fallbackDept = await prisma.department.findFirst({
        select: { id: true },
      });

      for (let i = 0; i < members.length; i++) {
        const m = members[i];
        let targetFacultyId = m.facultyId;

        // If user added a NEW / External faculty member not in database
        if (m.isNew || !targetFacultyId || targetFacultyId === "NEW") {
          let facultyRecord = null;
          const cleanEmail = m.email?.trim() || "";

          if (cleanEmail) {
            facultyRecord = await prisma.facultyMember.findFirst({
              where: { email: { equals: cleanEmail, mode: "insensitive" } },
            });
          }

          if (!facultyRecord) {
            const randomCode = Math.floor(1000 + Math.random() * 9000);
            
            // Connect to existing department or create a fallback department
            const deptId =
              fallbackDept?.id ||
              (
                await prisma.department.upsert({
                  where: { code: "GEN" },
                  update: {},
                  create: {
                    name: "General Administration & Statutory Cells",
                    code: "GEN",
                  },
                  select: { id: true },
                })
              ).id;

            facultyRecord = await prisma.facultyMember.create({
              data: {
                fullName: m.name?.trim() || "Faculty Member",
                email: cleanEmail || `ic-${Date.now()}@geckishanganj.ac.in`,
                facultyCode: `FAC-IC-${randomCode}`,
                designation: m.department?.trim() || "Internal Committee Member",
                phone: m.phone?.trim() || null,
                defaultPhotoUrl: m.photoUrl?.trim() || null,
                department: {
                  connect: { id: deptId },
                },
              },
            });
          } else {
            await prisma.facultyMember.update({
              where: { id: facultyRecord.id },
              data: {
                fullName: m.name?.trim() || facultyRecord.fullName,
                designation: m.department?.trim() || facultyRecord.designation,
                defaultPhotoUrl: m.photoUrl?.trim() || facultyRecord.defaultPhotoUrl,
              },
            });
          }
          targetFacultyId = facultyRecord.id;
        } else if (m.photoUrl) {
          // If updating photo for an existing faculty member
          await prisma.facultyMember.update({
            where: { id: targetFacultyId },
            data: { defaultPhotoUrl: m.photoUrl.trim() },
          });
        }

        await prisma.antiRaggingMember.create({
          data: {
            configId: "default",
            facultyId: targetFacultyId,
            role: m.role || "Member",
            isHead: Boolean(m.isHead),
            phone: m.phone || "",
            email: m.email || "",
            order: i + 1,
          },
        });
      }
    }

    return NextResponse.json({ success: true, config: updated }, { status: 200 });
  } catch (error) {
    console.error("Anti-Ragging Config PUT Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update configuration." },
      { status: 500 }
    );
  }
}