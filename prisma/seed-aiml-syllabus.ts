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
  label: string;
  specialization: string;
  courses: SyllabusCourse[];
};

const toRoman = (number: number): string => {
  const numerals = ["I", "II", "III", "IV", "V", "VI"];
  const numeral = numerals[number - 1];
  if (!numeral) throw new Error(`Unsupported semester number: ${number}`);
  return numeral;
};

const syllabus: SyllabusSemester[] = [
  {
    number: 1,
    label: "Semester I",
    specialization: "AI & ML",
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
    label: "Semester II",
    specialization: "AI & ML",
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
    label: "Semester III",
    specialization: "AI & ML",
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
    label: "Semester IV",
    specialization: "AI & ML",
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
    label: "Semester V",
    specialization: "AI & ML",
    courses: [
      { code: "157501", title: "Database Management System", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "157502", title: "Artificial Intelligence", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "157503", title: "Computer Network", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "157504", title: "Machine Learning", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "157505", title: "Seminar", lectureHours: 1, tutorialHours: 0, practicalHours: 0, credits: 1, type: "theory", duration: null },
      { code: "", title: "Program Elective Courses-I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Professional Practice, Law & Ethics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "157511P", title: "Summer Entrepreneurship-II", lectureHours: 0, tutorialHours: 0, practicalHours: 6, credits: 6, type: "practical", duration: "6 Weeks" },
      { code: "157512P", title: "NPTEL Course", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "practical", duration: null },
      { code: "157501P", title: "Database Management System Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "lab", duration: null },
      { code: "157503P", title: "Computer Network Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
    ],
  },
  {
    number: 6,
    label: "Semester VI",
    specialization: "AI & ML",
    courses: [
      { code: "157601", title: "Automata Theory and Compiler Design", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "157602", title: "Ad hoc & Network Sensors", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "157603", title: "Python Programming", lectureHours: 2, tutorialHours: 0, practicalHours: 0, credits: 2, type: "theory", duration: null },
      { code: "157604", title: "Cryptography", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "157605", title: "AI and Ethics", lectureHours: 1, tutorialHours: 0, practicalHours: 0, credits: 1, type: "theory", duration: null },
      { code: "157606", title: "Constitution of India", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "1576XX", title: "Program Elective Course-II", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "1576XX", title: "Program Elective Course-III", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "157602P", title: "Ad hoc & Network Sensors Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "lab", duration: null },
      { code: "157603P", title: "Python Programming Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "157607P", title: "NPTEL Course-II Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 4, credits: 2, type: "lab", duration: null },
    ],
  },
];

const databaseUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Set DIRECT_URL or DATABASE_URL before importing the syllabus.");
}

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});

async function main() {
  const departments = await prisma.department.findMany({
    where: { code: { in: ["AIML", "CSE"], mode: "insensitive" } },
    select: { id: true, code: true },
  });

  const aimlDepartments = departments.filter((department) => department.code.toUpperCase() === "AIML");
  const cseDepartments = departments.filter((department) => department.code.toUpperCase() === "CSE");

  if (aimlDepartments.length !== 1 || cseDepartments.length !== 1) {
    throw new Error(
      `Expected exactly one AIML and one CSE department; found ${aimlDepartments.length} AIML and ${cseDepartments.length} CSE.`,
    );
  }

  let totalCourses = 0;
  let removedCseSemesters = 0;
  await prisma.$transaction(async (tx) => {
    for (const semester of syllabus) {
      const semesterNames = [`Semester ${semester.number}`, `Semester ${toRoman(semester.number)}`];
      const matches = await tx.curriculumSemester.findMany({
        where: {
          departmentId: aimlDepartments[0].id,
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
          `Found duplicate AIML ${semester.label} records; refusing to overwrite ambiguously.`,
        );
      }

      const semesterRecord = matches[0]
        ? await tx.curriculumSemester.update({
            where: { id: matches[0].id },
            data: {
              semester: semester.label,
              semesterNumber: semester.number,
              specialization: semester.specialization,
            },
          })
        : await tx.curriculumSemester.create({
            data: {
              departmentId: aimlDepartments[0].id,
              semester: semester.label,
              semesterNumber: semester.number,
              specialization: semester.specialization,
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

    const cseSemesterAliases = syllabus.flatMap((semester) => [
      `Semester ${semester.number}`,
      `Semester ${toRoman(semester.number)}`,
    ]);
    const cseSemesters = await tx.curriculumSemester.findMany({
      where: {
        departmentId: cseDepartments[0].id,
        OR: [
          { semesterNumber: { in: syllabus.map((semester) => semester.number) } },
          ...cseSemesterAliases.map((name) => ({
            semester: { equals: name, mode: "insensitive" as const },
          })),
        ],
      },
      include: {
        courses: {
          select: { code: true, title: true },
          orderBy: { order: "asc" },
        },
      },
    });

    for (const cseSemester of cseSemesters) {
      const expected = syllabus.find((semester) =>
        cseSemester.semesterNumber === semester.number ||
        [`semester ${semester.number}`, `semester ${toRoman(semester.number)}`].includes(
          cseSemester.semester.trim().toLowerCase(),
        ),
      );
      if (!expected) continue;

      const isImportedSyllabus =
        cseSemester.courses.length === expected.courses.length &&
        expected.courses.every(
          (course, index) =>
            cseSemester.courses[index]?.code === course.code &&
            cseSemester.courses[index]?.title === course.title,
        );
      if (isImportedSyllabus) {
        await tx.curriculumSemester.delete({ where: { id: cseSemester.id } });
        removedCseSemesters += 1;
      }
    }
  }, { maxWait: 30_000, timeout: 120_000 });

  console.log(
    `Seeded ${totalCourses} AI & ML syllabus courses across ${syllabus.length} semesters; removed ${removedCseSemesters} matching imported semester records from CSE.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed the AI & ML syllabus:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
