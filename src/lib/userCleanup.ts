import prisma from "@/lib/prisma";

/**
 * Deletes a student account AND all non-FK associated records atomically.
 * FK-linked rows (GrievanceTicket, GrievanceHistory, BookTransaction, FeeRecord,
 * ScholarshipApplication, SemesterCorrectionRequest) cascade at the DB level.
 */
export async function deleteStudentWithAllData(studentId: string) {
  return prisma.$transaction(async (tx) => {
    const student = await tx.student.findUnique({
      where: { id: studentId },
      select: { id: true, email: true },
    });
    if (!student) return null;

    await Promise.all([
      tx.userSession.deleteMany({
        where: { userId: student.id, actorType: "STUDENT" },
      }),
      tx.emailChangeRequest.deleteMany({
        where: { studentId: student.id },
      }),
      tx.otpVerification.deleteMany({
        where: { email: student.email.toLowerCase() },
      }),
      tx.grievanceTicket.deleteMany({
        where: { studentId: student.id },
      }),
    ]);

    await tx.student.delete({ where: { id: student.id } });
    return student;
  });
}

/**
 * Deletes a staff account AND cleans up all active device sessions atomically.
 * Student grievance tickets assigned to this staff member are preserved as unassigned.
 */
export async function deleteStaffWithAllData(staffId: string) {
  return prisma.$transaction(async (tx) => {
    const staff = await tx.staff.findUnique({
      where: { id: staffId },
      select: { id: true, email: true },
    });
    if (!staff) return null;

    await tx.userSession.deleteMany({
      where: { userId: staff.id, actorType: "STAFF" },
    });

    await tx.staff.delete({ where: { id: staff.id } });
    return staff;
  });
}
