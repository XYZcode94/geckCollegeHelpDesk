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
      { code: "100101", title: "Communication Skills", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100102", title: "Engineering Mathematics-I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100104", title: "Engineering Physics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100105", title: "Introduction to AI", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100106", title: "Basic Electrical Engineering", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100101P", title: "Communication Skills Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "100104P", title: "Engineering Physics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "100106P", title: "Basic Electrical Engineering Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "100112P", title: "Programming for Problem Solving Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "100113P", title: "Sports/Yoga/NCC/NSS", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Practical", duration: null },
    ],
  },
  {
    number: 2,
    courses: [
      { code: "100215", title: "Engineering Chemistry", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100202", title: "Engineering Mathematics-II", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "100216", title: "Communicative English", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100209", title: "Basic Electronics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100217", title: "Engineering Graphics & Design", lectureHours: 1, tutorialHours: 0, practicalHours: 0, credits: 1, type: "Theory", duration: null },
      { code: "100220P", title: "Sports/Yoga/NCC/NSS", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Practical", duration: null },
      { code: "100215P", title: "Engineering Chemistry Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "100216P", title: "Communicative English Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "100209P", title: "Basic Electronics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "100217P", title: "Engineering Graphics & Design Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "Lab", duration: null },
    ],
  },
  {
    number: 3,
    courses: [
      { code: "103301", title: "Electrical Circuit Analysis", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "103302", title: "Analog Electronics", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "103303", title: "Electrical Machine-I", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "103304", title: "Engineering Mathematics-III", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "103305", title: "Engineering Mechanics", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "103306", title: "Universal Human Values", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "103307", title: "Indian Knowledge System", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "Theory", duration: null },
      { code: "103301P", title: "Electrical Circuit Analysis Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "103302P", title: "Analog Electronics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "103303P", title: "Electrical Machine-I Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "103308", title: "Internship – I", lectureHours: null, tutorialHours: null, practicalHours: null, credits: 2, type: "Internship", duration: "2 Weeks" },
    ],
  },
  {
    number: 4,
    courses: [
      { code: "103401", title: "Digital Electronics", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "103402", title: "Signals and Systems", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "103403", title: "Electrical Machine-II", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "103404", title: "Electromagnetic Field Theory", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "103405", title: "Control System", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "103406", title: "Environmental Science", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "Theory", duration: null },
      { code: "103401P", title: "Digital Electronics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "103403P", title: "Electrical Machine-II Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "103405P", title: "Control System Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "103407", title: "NPTEL-I (Open Course)", lectureHours: null, tutorialHours: null, practicalHours: null, credits: 3, type: "Open Course", duration: "12 weeks" },
    ],
  },
  {
    number: 5,
    courses: [
      { code: "100507", title: "Power Systems-I (Apparatus and Modeling)", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100507P", title: "Power Systems Lab - I", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "100502", title: "Control Systems", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100502P", title: "Control Systems Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "100504", title: "Microprocessors", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100504P", title: "Microprocessors Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "100506", title: "Power Electronics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100506P", title: "Power Electronics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "104503", title: "Program Elective - 1 (Linear Control System)", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Elective", duration: null },
      { code: "100511P", title: "OE-1 (MOOC) MOOCs / SWAYAM / NPTEL Courses - 1", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Open Elective", duration: null },
      { code: "100510", title: "Summer Entrepreneurship-II", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "Practical", duration: null },
      { code: "", title: "Graduate Employability Skills and Competitive Courses (GATE, IES, etc.)", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "Theory", duration: null },
    ],
  },
  {
    number: 6,
    courses: [
      { code: "", title: "Digital Signal Processing", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "", title: "Introduction to VLSI Design", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "", title: "Power Systems – II (Operation and Control)", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "", title: "Professional Skill Development", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "", title: "Program Elective – III", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Elective", duration: null },
      { code: "", title: "Program Elective – II", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Elective", duration: null },
      { code: "", title: "MOOCs / SWAYAM / NPTEL Courses - 2", lectureHours: 2, tutorialHours: 0, practicalHours: 0, credits: 2, type: "Open Course", duration: null },
      { code: "", title: "Digital Signal Processing Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "", title: "Electronics Design Lab (Practical)", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "Lab", duration: null },
      { code: "", title: "Introduction to VLSI Design Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "", title: "Power Systems Lab – II", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
    ],
  },
  {
    number: 7,
    courses: [
      { code: "103702", title: "Human Values & Ethics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "Theory", duration: null },
      { code: "", title: "Open Elective- I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Open Elective", duration: null },
      { code: "", title: "Open Elective- II", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Open Elective", duration: null },
      { code: "103701", title: "Power System Protection", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "", title: "Program Elective- IV", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Elective", duration: null },
      { code: "100709P", title: "Project- I", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "Project", duration: null },
      { code: "100706P", title: "Seminar", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Practical", duration: null },
      { code: "100702P", title: "Summer Entrepreneurship- III", lectureHours: 0, tutorialHours: 0, practicalHours: 16, credits: 8, type: "Practical", duration: null },
    ],
  },
  {
    number: 8,
    courses: [
      { code: "", title: "Open Elective- III", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Open Elective", duration: null },
      { code: "", title: "Open Elective- IV", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Open Elective", duration: null },
      { code: "", title: "Program Elective- V", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Elective", duration: null },
      { code: "", title: "Program Elective- VI", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Elective", duration: null },
      { code: "", title: "Project- II", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "Project", duration: null },
    ],
  },
];

const databaseUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Set DIRECT_URL or DATABASE_URL before importing the EE syllabus.");
}

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});

async function main() {
  const departments = await prisma.department.findMany({
    where: { code: { equals: "EE", mode: "insensitive" } },
    select: { id: true },
  });

  if (departments.length !== 1) {
    throw new Error(`Expected exactly one EE department; found ${departments.length}.`);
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
          `Found duplicate EE Semester ${roman} records; refusing to overwrite ambiguously.`,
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

  console.log(`Seeded ${totalCourses} EE syllabus courses across ${syllabus.length} semesters.`);
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed the EE syllabus:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
