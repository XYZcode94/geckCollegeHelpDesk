import "dotenv/config";
import { PrismaClient } from "@prisma/client";

type SyllabusCourse = {
  code: string;
  title: string;
  lectureHours: number | null;
  tutorialHours: number | null;
  practicalHours: number | null;
  credits: number;
  type: string;
  duration: string | null;
};

type SyllabusSemester = {
  number: number;
  courses: SyllabusCourse[];
};

const romanNumerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

const syllabus: SyllabusSemester[] = [
  {
    number: 1,
    courses: [
      { code: "100101", title: "Communication Skills", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100102", title: "Engineering Mathematics-I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100103", title: "Engineering Chemistry", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100105", title: "Introduction to AI", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100107", title: "Engineering Graphics and Design", lectureHours: 2, tutorialHours: 0, practicalHours: 0, credits: 2, type: "theory", duration: null },
      { code: "100101P", title: "Communication Skills Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100103P", title: "Engineering Chemistry Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100107P", title: "Engineering Graphics and Design Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "lab", duration: null },
      { code: "100112P", title: "Programming for Problem Solving Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100113P", title: "Sports/Yoga/NCC/NSS", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "practical", duration: null },
    ],
  },
  {
    number: 2,
    courses: [
      { code: "100201", title: "Engineering Physics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100202", title: "Engineering Mathematics-II", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "100203", title: "Programming for Problem Solving", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100211", title: "Workshop", lectureHours: 1, tutorialHours: 0, practicalHours: 0, credits: 1, type: "theory", duration: null },
      { code: "100212", title: "Basic Electrical Engineering", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100201P", title: "Engineering Physics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100203P", title: "Programming for Problem Solving Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100211P", title: "Workshop Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "lab", duration: null },
      { code: "100212P", title: "Basic Electrical Engineering Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100214P", title: "Swachha Bharat Mission", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "practical", duration: null },
    ],
  },
  {
    number: 3,
    courses: [
      { code: "101301", title: "Solid Mechanics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101302", title: "Engineering Mathematics-III", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "101303", title: "Universal Human Values", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101304", title: "Surveying and Geomatics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101305", title: "Fluid Mechanics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101306", title: "Materials Testing & Evaluation", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101307", title: "Indian Knowledge System", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "101301P", title: "Solid Mechanics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101304P", title: "Surveying and Geomatics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101305P", title: "Fluid Mechanics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101306P", title: "Materials Testing & Evaluation Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101308", title: "Internship-I", lectureHours: null, tutorialHours: null, practicalHours: null, credits: 2, type: "internship", duration: "2 Weeks" },
    ],
  },
  {
    number: 4,
    courses: [
      { code: "101401", title: "Transportation Engineering", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101402", title: "Building Planning and Computer-Aided Civil Engineering Drawing", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101403", title: "Geotechnical Engineering-I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101404", title: "Hydraulic Engineering", lectureHours: 2, tutorialHours: 0, practicalHours: 0, credits: 2, type: "theory", duration: null },
      { code: "101405", title: "Structural Analysis", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "101406", title: "Engineering Geology", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101407", title: "Civil Engineering - Societal & Global Impact", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "101401P", title: "Transportation Engineering Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101402P", title: "Building Planning and Computer-Aided Civil Engineering Drawing Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101403P", title: "Geotechnical Engineering-I Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101404P", title: "Hydraulic Engineering Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101406P", title: "Engineering Geology Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101408", title: "NPTEL-I (Open Course)", lectureHours: null, tutorialHours: null, practicalHours: null, credits: 3, type: "open_course", duration: "12 Weeks" },
    ],
  },
  {
    number: 5,
    courses: [
      { code: "101506", title: "Mechanics of Materials", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101504", title: "Hydraulic Engineering", lectureHours: 2, tutorialHours: 0, practicalHours: 0, credits: 2, type: "theory", duration: null },
      { code: "101501", title: "Analysis and Design of Concrete Structure", lectureHours: 2, tutorialHours: 1, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101503", title: "Geotechnical Engineering-I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101505", title: "Hydrology & Water Resources Engineering", lectureHours: 2, tutorialHours: 0, practicalHours: 0, credits: 2, type: "theory", duration: null },
      { code: "101502", title: "Environmental Engineering-I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101507", title: "Transportation Engineering", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "", title: "Environmental Science", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "101504P", title: "Hydraulic Engineering Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101503P", title: "Geotechnical Engineering-I Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101505P", title: "Hydrology & Water Resources Engineering Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101502P", title: "Environmental Engineering-I Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "101507P", title: "Transportation Engineering Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "", title: "Summer Entrepreneurship-II", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "practical", duration: null },
    ],
  },
  {
    number: 6,
    courses: [
      { code: "101602", title: "Construction Engineering & Management", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101603", title: "Design of Steel Structure", lectureHours: 2, tutorialHours: 1, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101604", title: "Engineering Economics, Estimation & Costing", lectureHours: 2, tutorialHours: 0, practicalHours: 0, credits: 2, type: "theory", duration: null },
      { code: "101605", title: "Environmental Engineering-II", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "101606", title: "Geotechnical Engineering-II", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "1016XX", title: "Program Elective-I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "101604P", title: "Engineering Economics, Estimation & Costing Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100604P", title: "NPTEL Courses-2", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "lab", duration: null },
    ],
  },
  {
    number: 7,
    courses: [
      { code: "100705", title: "Graduate Employability Skills and Competitive Courses (GATE, IES, etc.)", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "", title: "Open Elective-I [OE-I]", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "101701", title: "Professional Practice, Law & Ethics", lectureHours: 2, tutorialHours: 0, practicalHours: 0, credits: 2, type: "theory", duration: null },
      { code: "", title: "Program Elective-III [PE-III]", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Program Elective-II [PE-II]", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "100709", title: "Project-I", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "project", duration: null },
      { code: "100707", title: "Summer Entrepreneurship-III", lectureHours: 0, tutorialHours: 0, practicalHours: 16, credits: 8, type: "practical", duration: null },
    ],
  },
  {
    number: 8,
    courses: [
      { code: "", title: "Open Elective-II", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Program Elective-IV", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Program Elective-V", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Program Elective-VI", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Project-II", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "project", duration: null },
    ],
  },
];

const databaseUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Set DIRECT_URL or DATABASE_URL before importing the Civil syllabus.");
}

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});

async function main() {
  const departments = await prisma.department.findMany({
    where: { code: { equals: "CIVIL", mode: "insensitive" } },
    select: { id: true },
  });

  if (departments.length !== 1) {
    throw new Error(`Expected exactly one CIVIL department; found ${departments.length}.`);
  }

  const departmentId = departments[0].id;
  let totalCourses = 0;
  await prisma.$transaction(async (tx) => {
    for (const semester of syllabus) {
      const roman = romanNumerals[semester.number - 1];
      if (!roman) throw new Error(`Missing Roman numeral for semester ${semester.number}.`);
      const semesterNames = [`Semester ${semester.number}`, `Semester ${roman}`];
      const matches = await tx.curriculumSemester.findMany({
        where: {
          departmentId,
          OR: [
            { semesterNumber: semester.number },
            ...semesterNames.map((name) => ({
              semester: { equals: name, mode: "insensitive" as const },
            })),
          ],
        },
        select: { id: true },
      });

      if (matches.length > 1) {
        throw new Error(
          `Found duplicate CIVIL Semester ${roman} records; refusing to overwrite ambiguously.`,
        );
      }

      const semesterRecord = matches[0]
        ? await tx.curriculumSemester.update({
            where: { id: matches[0].id },
            data: {
              semester: `Semester ${roman}`,
              semesterNumber: semester.number,
              specialization: null,
            },
          })
        : await tx.curriculumSemester.create({
            data: {
              departmentId,
              semester: `Semester ${roman}`,
              semesterNumber: semester.number,
              specialization: null,
            },
          });

      await tx.curriculumCourse.deleteMany({
        where: { semesterId: semesterRecord.id },
      });
      await tx.curriculumCourse.createMany({
        data: semester.courses.map((course, index) => ({
          semesterId: semesterRecord.id,
          code: course.code,
          title: course.title,
          credits: course.credits,
          type: course.type,
          lectureHours: course.lectureHours,
          tutorialHours: course.tutorialHours,
          practicalHours: course.practicalHours,
          duration: course.duration,
          order: index + 1,
        })),
      });

      totalCourses += semester.courses.length;
    }
  }, { maxWait: 30_000, timeout: 120_000 });

  console.log(`Seeded ${totalCourses} Civil syllabus courses across ${syllabus.length} semesters.`);
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed the Civil syllabus:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
