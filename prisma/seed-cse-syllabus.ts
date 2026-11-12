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
      { code: "100102", title: "Engineering Mathematics-I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100104", title: "Engineering Physics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100105", title: "Introduction to AI", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100108", title: "Computer Fundamentals & Emerging Technologies", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100109", title: "Universal Human Values", lectureHours: 2, tutorialHours: 0, practicalHours: 0, credits: 2, type: "theory", duration: null },
      { code: "100110", title: "Essence of Indian Constitution", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "100111", title: "Basics of Electrical & Electronics Engineering", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100104P", title: "Engineering Physics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100111P", title: "Basics of Electrical & Electronics Engineering Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100112P", title: "Programming for Problem Solving Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
    ],
  },
  {
    number: 2,
    courses: [
      { code: "100215", title: "Engineering Chemistry", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100202", title: "Engineering Mathematics-II", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "100216", title: "Communicative English", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100218", title: "Python Programming", lectureHours: 2, tutorialHours: 0, practicalHours: 0, credits: 2, type: "theory", duration: null },
      { code: "100219", title: "Introduction to Web Design", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100220P", title: "Sports/Yoga/NCC/NSS", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "practical", duration: null },
      { code: "100215P", title: "Engineering Chemistry Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100216P", title: "Communicative English Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100218P", title: "Python Programming Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100219P", title: "Introduction to Web Design Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
    ],
  },
  {
    number: 3,
    courses: [
      { code: "105301", title: "Digital Electronics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105302", title: "Data Structure and Algorithms", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105303", title: "Object Oriented Programming using JAVA", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105304", title: "Discrete Mathematics and Graph Theory", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "105305", title: "Operating System", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105306", title: "Universal Human Values", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105307", title: "Indian Knowledge System", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "105301P", title: "Digital Electronics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "105302P", title: "Data Structure and Algorithms Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "105303P", title: "Object Oriented Programming using JAVA Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "105305P", title: "Operating System Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "105308", title: "Internship-I", lectureHours: null, tutorialHours: null, practicalHours: null, credits: 2, type: "internship", duration: "2 Weeks" },
    ],
  },
  {
    number: 4,
    courses: [
      { code: "105401", title: "Computer Organization and Architecture", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105402", title: "Formal Language and Automata Theory", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "105403", title: "Design and Analysis of Algorithms", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105404", title: "Database Management System", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105405", title: "Effective Technical Communication", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105406", title: "Computer Networks", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105401P", title: "Computer Organization and Architecture Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "105403P", title: "Design and Analysis of Algorithms Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "105404P", title: "Database Management System Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "105406P", title: "Computer Networks Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "105407", title: "NPTEL-I (Open Course)", lectureHours: null, tutorialHours: null, practicalHours: null, credits: 3, type: "open_course", duration: "12 Weeks" },
    ],
  },
  {
    number: 5,
    courses: [
      { code: "100508", title: "Professional Skill Development", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105501", title: "Artificial Intelligence", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105502", title: "Database Management Systems", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105503", title: "Formal Language & Automata Theory", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "105504", title: "Software Engineering", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105505", title: "Seminar", lectureHours: 1, tutorialHours: 0, practicalHours: 0, credits: 1, type: "theory", duration: null },
      { code: "100510P", title: "Summer Entrepreneurship-II", lectureHours: null, tutorialHours: null, practicalHours: null, credits: 6, type: "practical", duration: null },
      { code: "100511P", title: "NPTEL Courses-2", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "lab", duration: null },
      { code: "105502P", title: "Database Management Systems Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "lab", duration: null },
    ],
  },
  {
    number: 6,
    courses: [
      { code: "100602", title: "Computer Networks", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105601", title: "Compiler Design", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "105602", title: "Machine Learning", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "1056XX", title: "Program Elective-I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "1056XX", title: "Program Elective-II", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "105601P", title: "Compiler Design Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "lab", duration: null },
      { code: "100602P", title: "Computer Networks Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "lab", duration: null },
      { code: "105620P", title: "Python Programming Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100604P", title: "NPTEL Courses-2", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "lab", duration: null },
    ],
  },
  {
    number: 7,
    courses: [
      { code: "100708", title: "Biology for Engineers", lectureHours: 2, tutorialHours: 1, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "", title: "Open Elective-I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Open Elective-II", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Program Elective-III", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "100701", title: "Induction Program", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "", title: "Project-I", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "project", duration: null },
      { code: "", title: "Summer Entrepreneurship-III", lectureHours: 0, tutorialHours: 0, practicalHours: 16, credits: 8, type: "practical", duration: null },
      { code: "", title: "Professional Elective Lab-II", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
    ],
  },
  {
    number: 8,
    courses: [
      { code: "", title: "Open Elective-III", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Open Elective-IV", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Program Elective-IV", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Program Elective-V", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Project-II", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "project", duration: null },
    ],
  },
];

const databaseUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Set DIRECT_URL or DATABASE_URL before importing the CSE syllabus.");
}

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});

async function main() {
  const departments = await prisma.department.findMany({
    where: { code: { equals: "CSE", mode: "insensitive" } },
    select: { id: true },
  });

  if (departments.length !== 1) {
    throw new Error(`Expected exactly one CSE department; found ${departments.length}.`);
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
          `Found duplicate CSE Semester ${roman} records; refusing to overwrite ambiguously.`,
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

  console.log(`Seeded ${totalCourses} CSE syllabus courses across ${syllabus.length} semesters.`);
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed the CSE syllabus:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
