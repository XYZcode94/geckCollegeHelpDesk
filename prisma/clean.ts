import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function cleanDatabase() {
  console.log("🧹 Starting full database cleanup...");

  try {
    // -------------------------------------------------------------
    // STEP 1: Delete dependent child tables (Foreign key relations)
    // -------------------------------------------------------------
    console.log("-> Deleting curriculum courses and semesters...");
    await prisma.curriculumCourse.deleteMany({});
    await prisma.curriculumSemester.deleteMany({});

    console.log("-> Deleting department profiles...");
    await prisma.departmentProfile.deleteMany({});

    // -------------------------------------------------------------
    // STEP 2: Break circular references between Staff and Department
    // (Department points to Staff via hodId; Staff points to Department via primaryDepartmentId)
    // -------------------------------------------------------------
    console.log("-> Disconnecting relational foreign keys (HODs & Primary Departments)...");
    await prisma.department.updateMany({
      data: { hodId: null },
    });

    await prisma.staff.updateMany({
      data: { primaryDepartmentId: null },
    });

    // -------------------------------------------------------------
    // STEP 3: Delete Faculty and Staff records
    // (Preserves ADMIN role accounts so you do not lock yourself out)
    // -------------------------------------------------------------
    console.log("-> Purging staff & faculty accounts (preserving ADMIN accounts)...");
    const deletedStaff = await prisma.staff.deleteMany({
      where: {
        role: { not: "ADMIN" as any },
      },
    });
    console.log(`   Deleted ${deletedStaff.count} non-admin staff records.`);

    // -------------------------------------------------------------
    // STEP 4: Delete core departments
    // -------------------------------------------------------------
    console.log("-> Deleting departments...");
    const deletedDepts = await prisma.department.deleteMany({});
    console.log(`   Deleted ${deletedDepts.count} department records.`);

    // -------------------------------------------------------------
    // STEP 5: Delete auxiliary campus records & exam directory
    // -------------------------------------------------------------
    console.log("-> Deleting BEU exams, campus features, albums, status, and resources...");
    await prisma.bEUExam.deleteMany({});
    await prisma.campusFeature.deleteMany({});
    await prisma.galleryAlbum.deleteMany({});
    await prisma.liveStatus.deleteMany({});
    await prisma.campusResource.deleteMany({});

    console.log("✅ Database cleanup completed successfully!");
  } catch (error) {
    console.error("❌ Cleanup failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

cleanDatabase();