import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { resolveFacultyPhoto } from "@/lib/facultyPhotoResolver";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [config, activeStaff] = await Promise.all([
      prisma.antiRaggingConfig.findUnique({
        where: { id: "default" },
        include: {
          members: {
            include: {
              faculty: {
                include: {
                  department: { select: { name: true, code: true } },
                  staff: { select: { avatarUrl: true, employeeId: true } },
                },
              },
            },
            orderBy: { order: "asc" },
          },
        },
      }),
      prisma.staff.findMany({
        where: { status: "ACTIVE" },
        select: { email: true, employeeId: true, avatarUrl: true },
      }),
    ]);

    const staffByEmail = new Map(
      activeStaff.map((s) => [s.email.toLowerCase().trim(), s])
    );

    const members = (config?.members || []).map((item, idx) => {
      const fac = item.faculty;
      const cleanEmail = (item.email || fac?.email || "").toLowerCase().trim();
      const matched = cleanEmail ? staffByEmail.get(cleanEmail) : undefined;
      const { effectivePhotoUrl } = resolveFacultyPhoto({
        personalPhotoUrl: matched?.avatarUrl || fac?.staff?.avatarUrl || null,
        defaultPhotoUrl: fac?.defaultPhotoUrl || null,
        stableId: fac?.facultyCode || matched?.employeeId || item.id,
        email: cleanEmail,
        fullName: fac?.fullName || `Committee Member ${idx + 1}`,
      });

      return {
        id: item.id,
        name: fac?.fullName || "Faculty Member",
        role: item.role,
        isHead: item.isHead,
        department: fac?.department?.name || fac?.designation || "Engineering Faculty",
        email: cleanEmail || null,
        phone: item.phone || fac?.phone || null,
        photoUrl: effectivePhotoUrl,
      };
    });

    return NextResponse.json({
      success: true,
      config: {
        headerTitle:
          config?.headerTitle || "Internal Committee (IC) & Women Safety Cell",
        headerSubtitle:
          config?.headerSubtitle ||
          "Constituted under Sub-section (1) of Section 4 of the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013.",
        sheBoxUrl: config?.sheBoxUrl || "https://shebox.wcd.gov.in/",
        statutoryNotice:
          config?.statutoryNotice ||
          "Any aggrieved student, faculty member, or staff personnel can submit a written complaint directly to the Chairman / Nodal Officer or any designated committee member.",
      },
      members,
    });
  } catch (error) {
    console.error("Public Anti-Ragging GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load Internal Committee information." },
      { status: 500 }
    );
  }
}
