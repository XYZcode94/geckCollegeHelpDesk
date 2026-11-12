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
      { code: "104301", title: "Electronic Devices and Circuit Theory", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "104302", title: "Object Oriented Programming", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "104303", title: "Network Theory", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "104304", title: "Signal & System", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "104305", title: "Engineering Mathematics-III", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "104306", title: "Universal Human Values", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "104307", title: "Indian Knowledge System", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "Theory", duration: null },
      { code: "104301P", title: "Electronic Devices and Circuit Theory Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "104302P", title: "Object Oriented Programming Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "104308", title: "Internship-I", lectureHours: null, tutorialHours: null, practicalHours: null, credits: 2, type: "Internship", duration: "2 Weeks" },
    ],
  },
  {
    number: 4,
    courses: [
      { code: "104401", title: "Analog Electronics and Integrated Circuits", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "104402", title: "Digital Circuits", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "104403", title: "Electromagnetic Field Theory", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "104404", title: "Analog Communication", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "104405", title: "Electronics Materials and Instrumentation", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "104406", title: "NPTEL-I (Open Course)", lectureHours: null, tutorialHours: null, practicalHours: null, credits: 3, type: "Open Course", duration: "12 Weeks" },
      { code: "104401P", title: "Analog Electronics and Integrated Circuits Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "104402P", title: "Digital Circuits Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "104404P", title: "Analog Communication Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "104405P", title: "Electronics Materials and Instrumentation Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
    ],
  },
  {
    number: 5,
    courses: [
      { code: "EC109", title: "Digital Signal Processing", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "EC109P", title: "Digital Signal Processing Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "EC110", title: "Microprocessors and Microcontrollers", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "EC110P", title: "Microprocessors and Microcontrollers Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "EC111", title: "Linear Control Systems", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "EC112", title: "Linear Integrated Circuits and Applications", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "EC112P", title: "Linear Integrated Circuits and Applications Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "EC113", title: "Probability Theory and Stochastic Processes", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "EC114", title: "Computer Networks and Security", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "", title: "Environmental Science", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "Theory", duration: null },
      { code: "", title: "Summer Entrepreneurship-II", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "Practical", duration: null },
      { code: "", title: "Constitution of India/Essence of Indian Knowledge Traditional", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "Theory", duration: null },
    ],
  },
  {
    number: 6,
    courses: [
      { code: "100601", title: "Biology For Engineers", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "104601", title: "Computer Organization And Architecture", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "104602", title: "Digital Communication", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "104604", title: "Electronics Instruments And Measurement", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "Theory", duration: null },
      { code: "1046xx", title: "Program Elective-I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Elective", duration: null },
      { code: "100604", title: "MOOCs / SWAYAM / NPTEL Courses - 2", lectureHours: 2, tutorialHours: 0, practicalHours: 0, credits: 2, type: "Open Course", duration: null },
      { code: "100605", title: "Workshop/Heads On Training/Soft Skill", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "Practical", duration: null },
      { code: "104602P", title: "Digital Communication Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
      { code: "104604P", title: "Electronics Instruments And Measurement Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "Lab", duration: null },
    ],
  },
  {
    number: 7,
    courses: [
      { code: "104701", title: "Business Analytics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "104702", title: "Cost Management of Engineering Projects", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100705", title: "Graduate Employability Skills and Competitive Courses", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "Theory", duration: null },
      { code: "1047xx", title: "Program Elective - III", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Elective", duration: null },
      { code: "1047xx", title: "Program Elective - II", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Elective", duration: null },
      { code: "104703", title: "Wireless Communication", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Theory", duration: null },
      { code: "100709", title: "Project-I", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "Project", duration: null },
      { code: "100702", title: "Summer Entrepreneurship-III", lectureHours: 0, tutorialHours: 0, practicalHours: 16, credits: 8, type: "Practical", duration: null },
    ],
  },
  {
    number: 8,
    courses: [
      { code: "", title: "Open Elective- III", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Open Elective", duration: null },
      { code: "", title: "Open Elective- IV", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Open Elective", duration: null },
      { code: "", title: "Program Elective- IV", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Elective", duration: null },
      { code: "", title: "Program Elective- V", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "Elective", duration: null },
      { code: "", title: "Project-II", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "Project", duration: null },
    ],
  },
];

const databaseUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Set DIRECT_URL or DATABASE_URL before importing the ECE syllabus.");
}

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});

async function main() {
  const departments = await prisma.department.findMany({
    where: { code: { equals: "ECE", mode: "insensitive" } },
    select: { id: true },
  });

  if (departments.length !== 1) {
    throw new Error(`Expected exactly one ECE department; found ${departments.length}.`);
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
          `Found duplicate ECE Semester ${roman} records; refusing to overwrite ambiguously.`,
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

  console.log(`Seeded ${totalCourses} ECE syllabus courses across ${syllabus.length} semesters.`);
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed the ECE syllabus:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
