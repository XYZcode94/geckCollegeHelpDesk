import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getStudentSession, getStaffSession, getUnifiedAdminSession } from "@/lib/auth";
import { getAuthorizedStaff } from "@/lib/authorization";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    // 1. Check Admin JWT (Authorization: Bearer or admin_session)
    const adminSession = await getUnifiedAdminSession(request);
    if (adminSession) {
      const adminStaff = await prisma.staff.findFirst({
        where: {
          OR: [
            ...(adminSession.id ? [{ id: adminSession.id }] : []),
            ...(adminSession.email ? [{ email: adminSession.email.toLowerCase() }] : []),
          ],
          status: "ACTIVE",
        },
        select: {
          id: true,
          employeeId: true,
          fullName: true,
          email: true,
          role: true,
          department: true,
          designation: true,
          phone: true,
          avatarUrl: true,
          employmentType: true,
          dateOfJoining: true,
          hostelScope: true,
        },
      });

      if (adminStaff) {
        return NextResponse.json({
          success: true,
          authenticated: true,
          actorType: "ADMIN",
          user: adminStaff,
          permissions: ["system.admin"],
        });
      }
    }

    // 2. Check Staff JWT (Authorization: Bearer or staff_session)
    const staffSession = await getStaffSession(request);
    if (staffSession) {
      const auth = await getAuthorizedStaff();
      if (!auth) {
        return NextResponse.json(
          { success: false, authenticated: false, message: "Staff session expired or inactive." },
          { status: 401 }
        );
      }

      const staffProfile = await prisma.staff.findUnique({
        where: { id: auth.session.staffId },
        select: {
          id: true,
          employeeId: true,
          fullName: true,
          email: true,
          role: true,
          department: true,
          designation: true,
          phone: true,
          avatarUrl: true,
          employmentType: true,
          dateOfJoining: true,
          hostelScope: true,
          mustChangePassword: true,
          primaryDepartmentId: true,
        },
      });

      if (!staffProfile) {
        return NextResponse.json(
          { success: false, authenticated: false, message: "Staff record not found." },
          { status: 401 }
        );
      }

      return NextResponse.json({
        success: true,
        authenticated: true,
        actorType: "STAFF",
        user: staffProfile,
        permissions: auth.permissions,
        primaryDepartmentId: auth.primaryDepartmentId,
        sharedDepartmentIds: auth.sharedDepartmentIds,
        hostelScope: auth.hostelScope,
        isHOD: auth.isHOD,
      });
    }

    // 3. Check Student JWT (Authorization: Bearer or student_session)
    const studentSession = await getStudentSession(request);
    if (studentSession) {
      const student = await prisma.student.findUnique({
        where: { id: studentSession.studentId },
        select: {
          id: true,
          fullName: true,
          regNo: true,
          rollNo: true,
          email: true,
          phone: true,
          gender: true,
          department: true,
          branch: true,
          admissionType: true,
          admissionYear: true,
          currentSemester: true,
          academicYear: true,
          status: true,
          residenceType: true,
          hostelName: true,
          roomNumber: true,
          house: true,
          currentAddress: true,
          permanentAddress: true,
          pincode: true,
          guardianName: true,
          guardianPhone: true,
          bloodGroup: true,
          medicalIssues: true,
          emergencyContact: true,
          profileImage: true,
        },
      });

      if (!student || student.status !== "ACTIVE") {
        return NextResponse.json(
          { success: false, authenticated: false, message: "Student account inactive or missing." },
          { status: 401 }
        );
      }

      return NextResponse.json({
        success: true,
        authenticated: true,
        actorType: "STUDENT",
        user: student,
        permissions: ["student.self"],
      });
    }

    return NextResponse.json(
      { success: false, authenticated: false, message: "No active session." },
      { status: 401 }
    );
  } catch (error) {
    console.error("Mobile Session Hydration Error:", error);
    return NextResponse.json(
      { success: false, authenticated: false, message: "Failed to verify session." },
      { status: 500 }
    );
  }
}
