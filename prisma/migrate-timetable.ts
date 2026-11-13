import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { TIMETABLE_REGISTRY } from "./data/legacyTimetableRegistry";

const prisma = new PrismaClient();
const DAY_BY_LABEL = {
  Monday: "MONDAY",
  Tuesday: "TUESDAY",
  Wednesday: "WEDNESDAY",
  Thursday: "THURSDAY",
  Friday: "FRIDAY",
  Saturday: "SATURDAY",
} as const;

function getAcademicYear(session: string) {
  const match = session.match(/(\d{4})[–-](\d{4})/);
  if (!match || Number(match[2]) !== Number(match[1]) + 1) {
    throw new Error(`Cannot determine a consecutive academic year from "${session}".`);
  }
  return `${match[1]}-${match[2]}`;
}

function getSourceKey(branchCode: string, semester: number, academicYear: string) {
  return `legacy-${branchCode.toLowerCase()}-sem${semester}-${academicYear}`;
}

async function main() {
  const branchCodes = [...new Set(TIMETABLE_REGISTRY.map(({ branchCode }) => branchCode))];
  const departments = await prisma.department.findMany({
    where: { code: { in: branchCodes } },
    select: { id: true, code: true },
  });
  const departmentIds = new Map(departments.map(({ id, code }) => [code, id]));
  const missingBranches = branchCodes.filter((branchCode) => !departmentIds.has(branchCode));

  if (missingBranches.length > 0) {
    throw new Error(`Missing Department records for branches: ${missingBranches.join(", ")}`);
  }

  const importedKeys: string[] = [];
  const existingKeys: string[] = [];

  for (const routine of TIMETABLE_REGISTRY) {
    const academicYear = getAcademicYear(routine.session);
    const sourceKey = getSourceKey(routine.branchCode, routine.semester, academicYear);
    const existing = await prisma.timetable.findUnique({
      where: { sourceKey },
      select: { id: true },
    });

    if (existing) {
      existingKeys.push(sourceKey);
      continue;
    }

    const departmentId = departmentIds.get(routine.branchCode);
    if (!departmentId) {
      throw new Error(`Missing Department record for branch ${routine.branchCode}.`);
    }

    await prisma.timetable.create({
      data: {
        sourceKey,
        departmentId,
        academicYear,
        admissionBatch: null,
        semester: routine.semester,
        effectiveFrom: routine.effectiveFrom,
        classCoordinator: routine.classCoordinator,
        roomNo: routine.roomNo,
        pdfUrl: routine.pdfUrl,
        pdfName: routine.pdfUrl.split("/").pop() || null,
        isVerified: false,
        isPublished: false,
        periods: {
          create: routine.schedule.flatMap(({ day, periods }) =>
            periods.map((period) => ({
              day: DAY_BY_LABEL[day],
              slot: period.slot,
              time: period.time,
              subject: period.subject,
              code: period.code,
              faculty: period.faculty,
              room: period.room,
              isLab: period.isLab ?? false,
            }))
          ),
        },
      },
    });
    importedKeys.push(sourceKey);
  }

  const migrated = await prisma.timetable.findMany({
    where: { sourceKey: { in: importedKeys } },
    include: {
      department: { select: { code: true } },
      periods: { orderBy: [{ day: "asc" }, { slot: "asc" }] },
    },
  });
  const migratedByKey = new Map(migrated.map((routine) => [routine.sourceKey, routine]));
  const errors: string[] = [];

  for (const source of TIMETABLE_REGISTRY) {
    const academicYear = getAcademicYear(source.session);
    const sourceKey = getSourceKey(source.branchCode, source.semester, academicYear);
    if (!importedKeys.includes(sourceKey)) continue;

    const migratedRoutine = migratedByKey.get(sourceKey);
    if (!migratedRoutine) {
      errors.push(`${sourceKey}: missing timetable record`);
      continue;
    }

    if (
      migratedRoutine.department.code !== source.branchCode ||
      migratedRoutine.academicYear !== academicYear ||
      migratedRoutine.admissionBatch !== null ||
      migratedRoutine.semester !== source.semester ||
      migratedRoutine.effectiveFrom !== source.effectiveFrom ||
      migratedRoutine.classCoordinator !== source.classCoordinator ||
      migratedRoutine.roomNo !== source.roomNo ||
      migratedRoutine.pdfUrl !== source.pdfUrl ||
      migratedRoutine.isVerified ||
      migratedRoutine.isPublished
    ) {
      errors.push(`${sourceKey}: imported metadata does not match the legacy source`);
    }

    const expectedPeriods = source.schedule.flatMap(({ day, periods }) =>
      periods.map((period) => ({
        day: DAY_BY_LABEL[day],
        slot: period.slot,
        time: period.time,
        subject: period.subject,
        code: period.code,
        faculty: period.faculty,
        room: period.room,
        isLab: period.isLab ?? false,
      }))
    );
    if (migratedRoutine.periods.length !== expectedPeriods.length) {
      errors.push(`${sourceKey}: period count does not match the legacy source`);
      continue;
    }

    for (const expected of expectedPeriods) {
      const actual = migratedRoutine.periods.find(
        (period) => period.day === expected.day && period.slot === expected.slot
      );
      if (
        !actual ||
        actual.time !== expected.time ||
        actual.subject !== expected.subject ||
        actual.code !== expected.code ||
        actual.faculty !== expected.faculty ||
        actual.room !== expected.room ||
        actual.isLab !== expected.isLab
      ) {
        errors.push(`${sourceKey}: ${expected.day} period ${expected.slot} does not match`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`Timetable migration verification failed:\n${errors.join("\n")}`);
  }

  console.log(
    `Timetable migration verified: ${importedKeys.length} imported unpublished, unassigned records; ${existingKeys.length} existing records preserved.`
  );
}

main()
  .catch((error: unknown) => {
    console.error("Timetable migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
