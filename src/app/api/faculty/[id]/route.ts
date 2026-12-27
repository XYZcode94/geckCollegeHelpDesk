import { NextResponse } from "next/server";
import { findCanonicalFacultyByIdentifier } from "@/lib/canonicalFaculty";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const item = await findCanonicalFacultyByIdentifier(id);

    if (!item) {
      return NextResponse.json(
        { success: false, message: "Faculty profile not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      faculty: {
        id: item.id,
        facultyCode: item.facultyCode,
        fullName: item.fullName,
        designation: item.designation,
        qualification: item.qualification,
        qualifications: item.qualifications,
        specialization: item.specialization,
        researchInterests: item.researchInterests,
        email: item.email,
        phone: item.phone,
        office: item.office,
        bio: item.bio,
        isRegistered: item.isRegistered,
        verificationStatus: item.verificationStatus,
        accountStatus: item.accountStatus,
        department: item.department,
        photoUrl: item.photoUrl,
      },
    });
  } catch (error) {
    console.error("Faculty Detail GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch faculty profile." },
      { status: 500 }
    );
  }
}
