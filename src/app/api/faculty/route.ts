import { NextResponse } from "next/server";
import { getCanonicalFacultyDirectory } from "@/lib/canonicalFaculty";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const departmentCode = searchParams.get("department")?.trim().toLowerCase();
    const query = searchParams.get("query")?.trim().toLowerCase();

    const directory = await getCanonicalFacultyDirectory();

    const filtered = directory
      .filter((item) => {
        if (departmentCode && item.department?.code.toLowerCase() !== departmentCode) {
          return false;
        }
        if (query) {
          return (
            item.fullName.toLowerCase().includes(query) ||
            item.designation.toLowerCase().includes(query) ||
            item.specialization.toLowerCase().includes(query) ||
            item.qualification.toLowerCase().includes(query) ||
            (item.department?.name || "").toLowerCase().includes(query)
          );
        }
        return true;
      })
      .map((item) => ({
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
      }));

    return NextResponse.json({
      success: true,
      count: filtered.length,
      faculty: filtered,
    });
  } catch (error) {
    console.error("Public Faculty Directory GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load faculty directory." },
      { status: 500 }
    );
  }
}
