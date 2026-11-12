import "dotenv/config";
import { PrismaClient } from "@prisma/client";

type SyllabusCourse = {
  code: string;
  title: string;
  lectureHours: number | null;
  lectureHoursDisplay?: string | null;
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
      { code: "100206", title: "Workshop Practices", lectureHours: 2, tutorialHours: 0, practicalHours: 0, credits: 2, type: "theory", duration: null },
      { code: "100204", title: "Elements of Mechanical Engineering", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "100214P", title: "Swachha Bharat Mission", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "practical", duration: null },
      { code: "100201P", title: "Engineering Physics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100203P", title: "Programming for Problem Solving Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100206P", title: "Workshop Practices Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "100204P", title: "Elements of Mechanical Engineering Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
    ],
  },
  {
    number: 3,
    courses: [
      { code: "102301", title: "Engineering Mechanics", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "102302", title: "Material Science and Engineering", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "102303", title: "Engineering Mathematics-III", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "102304", title: "Thermodynamics", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "102305", title: "Basic Electronics Engineering", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "102306", title: "Universal Human Values", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "102307", title: "Indian Knowledge System", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "102301P", title: "Engineering Mechanics Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "102305P", title: "Basic Electronics Engineering Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "102308", title: "Internship-I", lectureHours: null, tutorialHours: null, practicalHours: null, credits: 2, type: "internship", duration: "2 Weeks" },
    ],
  },
  {
    number: 4,
    courses: [
      { code: "102401", title: "Applied Thermodynamics", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "102402", title: "Fluid Mechanics and Hydraulic Machines", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "102403", title: "Strength of Material", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "102404", title: "Kinematics of Machine", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "102405", title: "Project Management", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "102406", title: "NPTEL-I (Open course)", lectureHours: null, tutorialHours: null, practicalHours: null, credits: 3, type: "open_course", duration: "12 Weeks" },
      { code: "102402P", title: "Fluid Mechanics and Hydraulic Machines Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "102403P", title: "Strength of Material Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "102404P", title: "Kinematics of Machine Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
    ],
  },
  {
    number: 5,
    courses: [
      { code: "PCC-ME 301", title: "Heat Transfer", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "PCC-ME 302", title: "Fluid Machinery", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "PCC-ME 303", title: "Manufacturing Processes", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "PCC-ME 304", title: "Kinematics of Machine", lectureHours: 3, tutorialHours: 1, practicalHours: 0, credits: 4, type: "theory", duration: null },
      { code: "", title: "Constitution of India ...", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "", title: "Graduate Employability Skills ...", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "PCC-ME 301L", title: "Heat Transfer Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 3, credits: 1.5, type: "lab", duration: null },
      { code: "", title: "MOOCs / SWAYAM / NPTEL", lectureHours: null, lectureHoursDisplay: "-", tutorialHours: 0, practicalHours: 0, credits: 2, type: "open_course", duration: null },
      { code: "PCC-ME 302L", title: "Fluid Machinery Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 3, credits: 1.5, type: "lab", duration: null },
      { code: "PCC-ME 303L", title: "Manufacturing Processes Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 3, credits: 1.5, type: "lab", duration: null },
      { code: "", title: "Summer Entrepreneurship-II", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "practical", duration: null },
    ],
  },
  {
    number: 6,
    courses: [
      { code: "102601", title: "Design of Machine Elements", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "102602", title: "Dynamics of Machinery", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "102603", title: "Manufacturing Technology", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "102605", title: "Automation in Manufacturing", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "", title: "Program Elective-I", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Program Elective-II", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "102611", title: "Renewable Energy Systems (Open Elective-I)", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "102601P", title: "Design of Machine Elements Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
      { code: "102602P", title: "Dynamics of Machinery Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 3, credits: 1.5, type: "lab", duration: null },
      { code: "102603P", title: "Manufacturing Technology Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 3, credits: 1.5, type: "lab", duration: null },
      { code: "102605P", title: "Automation in Manufacturing Lab", lectureHours: 0, tutorialHours: 0, practicalHours: 2, credits: 1, type: "lab", duration: null },
    ],
  },
  {
    number: 7,
    courses: [
      { code: "100701", title: "Induction Program", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 0, type: "theory", duration: null },
      { code: "102701", title: "Internal Combustion Engines", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "theory", duration: null },
      { code: "1027xx", title: "Open Elective-II", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "1027xx", title: "Program Elective III", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "1027xx", title: "Program Elective-IV", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "102701L", title: "Internal Combustion Engines LAB", lectureHours: 0, tutorialHours: 0, practicalHours: 3, credits: 1.5, type: "lab", duration: null },
      { code: "100709", title: "Project-I", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "project", duration: null },
      { code: "100702", title: "Summer Entrepreneurship-III", lectureHours: 0, tutorialHours: 0, practicalHours: 16, credits: 8, type: "practical", duration: null },
    ],
  },
  {
    number: 8,
    courses: [
      { code: "", title: "Open Elective- III", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Open Elective- IV", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Program Elective- IV", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Program Elective- V", lectureHours: 3, tutorialHours: 0, practicalHours: 0, credits: 3, type: "elective", duration: null },
      { code: "", title: "Project- II", lectureHours: 0, tutorialHours: 0, practicalHours: 12, credits: 6, type: "project", duration: null },
    ],
  },
];

const databaseUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Set DIRECT_URL or DATABASE_URL before importing the Mechanical syllabus.");
}

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});

async function main() {
  const departments = await prisma.department.findMany({
    where: { code: { equals: "MECH", mode: "insensitive" } },
    select: { id: true },
  });

  if (departments.length !== 1) {
    throw new Error(`Expected exactly one MECH department; found ${departments.length}.`);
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
          `Found duplicate MECH Semester ${roman} records; refusing to overwrite ambiguously.`,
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
          lectureHoursDisplay: course.lectureHoursDisplay ?? null,
          tutorialHours: course.tutorialHours,
          practicalHours: course.practicalHours,
          duration: course.duration,
          order: index + 1,
        })),
      });

      totalCourses += semester.courses.length;
    }
  }, { maxWait: 30_000, timeout: 120_000 });

  console.log(`Seeded ${totalCourses} Mechanical syllabus courses across ${syllabus.length} semesters.`);
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed the Mechanical syllabus:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
