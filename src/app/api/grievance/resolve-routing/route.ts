import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { verifyStudentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("student_session")?.value;
    const session = await verifyStudentSession(token);

    if (!session || !session.studentId) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category")?.toUpperCase() || "FACILITY";
    const clubName = searchParams.get("clubName") || "Eyntra";

    // 1. Fetch authenticated student profile without invalid relation include
    const student = await prisma.student.findUnique({
      where: { id: session.studentId },
    });

    if (!student) {
      return NextResponse.json({ success: false, message: "Student record not found." }, { status: 404 });
    }

    // 2. Default fallback: Registrar & Central Registry
    let routing = {
      routingTag: "ADMIN_REGISTRAR",
      assignedStaffName: "Dr. Anand Sen",
      designation: "Registrar / Administrative Head",
      officialEmail: "registrar@college.edu.in",
    };

    switch (category) {
      case "HOSTEL": {
        const isMale = student.gender?.toUpperCase() === "MALE";
        const warden = await prisma.staff.findFirst({
          where: {
            role: "WARDEN",
            status: "ACTIVE",
            ...(student.hostelName
              ? { hostelScope: { contains: student.hostelName, mode: "insensitive" } }
              : { hostelScope: { contains: isMale ? "Boys" : "Girls", mode: "insensitive" } }),
          },
          select: { fullName: true, designation: true, email: true, hostelScope: true },
        });

        routing = {
          routingTag: isMale ? "HOSTEL_BOYS_WARDEN" : "HOSTEL_GIRLS_WARDEN",
          assignedStaffName: warden?.fullName || (isMale ? "Dr. Rajesh Sharma" : "Dr. Sunita Rao"),
          designation: warden?.designation || (isMale ? "Chief Warden (Boys Hostels)" : "Chief Warden (Girls Hostels)"),
          officialEmail: warden?.email || (isMale ? "warden.boys@college.edu.in" : "warden.girls@college.edu.in"),
        };
        break;
      }

      case "MESS": {
        const messIncharge = await prisma.staff.findFirst({
          where: { role: "MESS_INCHARGE", status: "ACTIVE" },
          select: { fullName: true, designation: true, email: true },
        });

        routing = {
          routingTag: "CAMPUS_MESS_INCHARGE",
          assignedStaffName: messIncharge?.fullName || "Mr. Ramesh Patil",
          designation: messIncharge?.designation || "Mess In-charge",
          officialEmail: messIncharge?.email || "mess.incharge@college.edu.in",
        };
        break;
      }

      case "ACADEMIC": {
        const deptName = student.department;
        const hod = await prisma.staff.findFirst({
          where: {
            role: "HOD",
            status: "ACTIVE",
            department: { contains: deptName, mode: "insensitive" },
          },
          select: { fullName: true, designation: true, email: true },
        });

        const deptCode = deptName.replace(/[^a-zA-Z]/g, "").slice(0, 4).toUpperCase();

        routing = {
          routingTag: `HOD_${deptCode}`,
          assignedStaffName: hod?.fullName || `HOD (${deptName})`,
          designation: hod?.designation || `Head of Department — ${deptName}`,
          officialEmail: hod?.email || `hod.${deptName.toLowerCase().replace(/[^a-z]/g, "")}@college.edu.in`,
        };
        break;
      }

      case "FACILITY": {
        // Query estate in-charge by department/designation/ID instead of invalid enum value
        const estateManager = await prisma.staff.findFirst({
          where: {
            status: "ACTIVE",
            OR: [
              { employeeId: "EMP-ESTATE-01" },
              { designation: { contains: "Facility", mode: "insensitive" } },
              { designation: { contains: "Estate", mode: "insensitive" } },
              { department: { contains: "Estate", mode: "insensitive" } },
              { department: { contains: "Maintenance", mode: "insensitive" } },
            ],
          },
          select: { fullName: true, designation: true, email: true },
        });

        routing = {
          routingTag: "FACILITY_INCHARGE",
          assignedStaffName: estateManager?.fullName || "Mr. Suresh Kumar",
          designation: estateManager?.designation || "Campus Facility In-charge",
          officialEmail: estateManager?.email || "estate.manager@college.edu.in",
        };
        break;
      }

      case "LIBRARY": {
        const librarian = await prisma.staff.findFirst({
          where: { role: "LIBRARIAN", status: "ACTIVE" },
          select: { fullName: true, designation: true, email: true },
        });

        routing = {
          routingTag: "CENTRAL_LIBRARY",
          assignedStaffName: librarian?.fullName || "Mr. Manjunath Swamy",
          designation: librarian?.designation || "Chief Librarian",
          officialEmail: librarian?.email || "library@college.edu.in",
        };
        break;
      }

      case "CLUBS": {
        const isCodex = clubName.toLowerCase().includes("codex");
        routing = {
          routingTag: isCodex ? "CLUB_CODEX_COORD" : "CLUB_EYNTRA_COORD",
          assignedStaffName: isCodex ? "Prof. Meera Das" : "Prof. Vikram Aditya",
          designation: isCodex ? "Faculty Advisor (Codex Club)" : "Faculty Advisor (Eyntra Club)",
          officialEmail: isCodex ? "codex.lead@college.edu.in" : "eyntra.lead@college.edu.in",
        };
        break;
      }

      case "ADMINISTRATIVE":
      default: {
        const registrar = await prisma.staff.findFirst({
          where: { role: "REGISTRAR", status: "ACTIVE" },
          select: { fullName: true, designation: true, email: true },
        });

        routing = {
          routingTag: "ADMIN_REGISTRAR",
          assignedStaffName: registrar?.fullName || "Dr. Anand Sen",
          designation: registrar?.designation || "Registrar / Administrative Head",
          officialEmail: registrar?.email || "registrar@college.edu.in",
        };
        break;
      }
    }

    return NextResponse.json({
      success: true,
      routing,
    });
  } catch (error) {
    console.error("Resolve routing error:", error);
    return NextResponse.json({ success: false, message: "Error calculating route." }, { status: 500 });
  }
}