import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyStudentSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("student_session")?.value;
    const session = await verifyStudentSession(token);

    if (!session || !session.email) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const student = await prisma.student.findUnique({
      where: { email: session.email as string },
      select: {
        department: true,
        gender: true,
        residenceType: true,
        hostelName: true,
      },
    });

    if (!student) {
      return NextResponse.json({ success: false, message: "Student not found." }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category")?.toUpperCase() || "FACILITY";
    const clubName = searchParams.get("clubName") || "Eyntra";

    let routingTag = "FACILITY_INCHARGE";
    let assignedStaffName = "Mr. Suresh Kumar";
    let designation = "Facility In-charge";
    let officialEmail = "estate.manager@college.edu.in";

    if (category === "HOSTEL") {
      const isMale = student.gender === "MALE";
      routingTag = isMale ? "HOSTEL_BOYS_WARDEN" : "HOSTEL_GIRLS_WARDEN";
      assignedStaffName = isMale ? "Dr. Rajesh Sharma" : "Dr. Sunita Rao";
      designation = isMale ? "Chief Warden (Boys Hostels)" : "Chief Warden (Girls Hostels)";
      officialEmail = isMale ? "warden.boys@college.edu.in" : "warden.girls@college.edu.in";
    } else if (category === "MESS") {
      routingTag = "CAMPUS_MESS_INCHARGE";
      assignedStaffName = "Mr. Ramesh Patil";
      designation = "Mess In-charge";
      officialEmail = "mess.incharge@college.edu.in";
    } else if (category === "CLUBS") {
      if (clubName.toLowerCase().includes("codex")) {
        routingTag = "CLUB_CODEX_COORD";
        assignedStaffName = "Prof. Meera Das";
        designation = "Faculty Advisor (Codex Club)";
        officialEmail = "codex.lead@college.edu.in";
      } else {
        routingTag = "CLUB_EYNTRA_COORD";
        assignedStaffName = "Prof. Vikram Aditya";
        designation = "Faculty Advisor (Eyntra Club)";
        officialEmail = "eyntra.lead@college.edu.in";
      }
    } else if (category === "ACADEMIC") {
      routingTag = `HOD_${student.department.replace(/[^a-zA-Z]/g, "").slice(0, 4).toUpperCase()}`;
      assignedStaffName = `HOD (${student.department})`;
      designation = `Head of Department — ${student.department}`;
      officialEmail = `hod.${student.department.toLowerCase().replace(/[^a-z]/g, "")}@college.edu.in`;
    } else if (category === "ADMINISTRATIVE") {
      routingTag = "ADMIN_REGISTRAR";
      assignedStaffName = "Dr. Anand Sen";
      designation = "Registrar / Administrative Head";
      officialEmail = "registrar@college.edu.in";
    }

    return NextResponse.json({
      success: true,
      routing: {
        routingTag,
        assignedStaffName,
        designation,
        officialEmail,
      },
    });
  } catch (error) {
    console.error("Resolve routing error:", error);
    return NextResponse.json({ success: false, message: "Error calculating route." }, { status: 500 });
  }
}