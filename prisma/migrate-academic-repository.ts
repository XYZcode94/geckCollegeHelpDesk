import "dotenv/config";
import { AcademicDocumentCategory, PrismaClient } from "@prisma/client";
import { LEGACY_ACADEMIC_DOCUMENTS } from "./data/legacyAcademicRepository";

const prisma = new PrismaClient();
const categoryByLegacyType = {
  syllabus: AcademicDocumentCategory.SYLLABUS,
  pyq: AcademicDocumentCategory.PYQ,
  midsem: AcademicDocumentCategory.MIDSEM,
} as const;

async function main() {
  const branchCodes = [...new Set(LEGACY_ACADEMIC_DOCUMENTS.map((item) => item.branch))];
  const departments = await prisma.department.findMany({
    where: { code: { in: branchCodes } },
    select: { id: true, code: true },
  });
  const departmentIds = new Map(departments.map((department) => [department.code, department.id]));
  const missingBranches = branchCodes.filter((branch) => !departmentIds.has(branch));

  if (missingBranches.length > 0) {
    throw new Error(`Missing Department records for branches: ${missingBranches.join(", ")}`);
  }

  const sourceKeys = LEGACY_ACADEMIC_DOCUMENTS.map((item) => item.id);
  const existing = await prisma.academicDocument.findMany({
    where: { sourceKey: { in: sourceKeys } },
    select: { id: true, sourceKey: true },
  });
  const existingKeys = new Set(existing.map((item) => item.sourceKey));

  for (const item of LEGACY_ACADEMIC_DOCUMENTS) {
    const departmentId = departmentIds.get(item.branch);
    if (!departmentId) {
      throw new Error(`Missing Department record for branch ${item.branch}`);
    }

    const document = await prisma.academicDocument.upsert({
      where: { sourceKey: item.id },
      update: {},
      create: {
        sourceKey: item.id,
        departmentId,
        category: categoryByLegacyType[item.type],
        courseCode: item.code,
        title: item.title,
        fileUrl: item.downloadUrl,
        fileType: "PDF",
        fileSizeDisplay: item.fileSize,
        legacyYear: item.year,
        isVerified: false,
        isPublished: false,
      },
    });

    await prisma.academicDocumentSemester.upsert({
      where: {
        documentId_semester: {
          documentId: document.id,
          semester: item.semester,
        },
      },
      update: {},
      create: {
        documentId: document.id,
        semester: item.semester,
      },
    });
  }

  const migratedDocuments = await prisma.academicDocument.findMany({
    where: { sourceKey: { in: sourceKeys } },
    select: {
      sourceKey: true,
      department: { select: { code: true } },
      category: true,
      courseCode: true,
      title: true,
      fileUrl: true,
      fileSizeDisplay: true,
      legacyYear: true,
      isVerified: true,
      isPublished: true,
      semesters: { select: { semester: true } },
    },
  });
  const documentsByKey = new Map(
    migratedDocuments.map((document) => [document.sourceKey, document])
  );
  const verificationErrors: string[] = [];

  if (migratedDocuments.length !== LEGACY_ACADEMIC_DOCUMENTS.length) {
    throw new Error(
      `Migration verification failed: expected ${LEGACY_ACADEMIC_DOCUMENTS.length} records, found ${migratedDocuments.length}.`
    );
  }

  for (const item of LEGACY_ACADEMIC_DOCUMENTS) {
    const document = documentsByKey.get(item.id);
    if (!document) {
      verificationErrors.push(`${item.id}: missing record`);
      continue;
    }

    const expected = {
      branch: item.branch,
      category: categoryByLegacyType[item.type],
      courseCode: item.code,
      title: item.title,
      fileUrl: item.downloadUrl,
      fileSizeDisplay: item.fileSize,
      legacyYear: item.year,
    };
    const actual = {
      branch: document.department.code,
      category: document.category,
      courseCode: document.courseCode,
      title: document.title,
      fileUrl: document.fileUrl,
      fileSizeDisplay: document.fileSizeDisplay,
      legacyYear: document.legacyYear,
    };

    const fields = [
      "branch",
      "category",
      "courseCode",
      "title",
      "fileUrl",
      "fileSizeDisplay",
      "legacyYear",
    ] as const;
    for (const field of fields) {
      if (actual[field] !== expected[field]) {
        verificationErrors.push(`${item.id}: ${field} does not match the legacy source`);
      }
    }

    if (!document.semesters.some((semester) => semester.semester === item.semester)) {
      verificationErrors.push(`${item.id}: semester ${item.semester} is missing`);
    }

    if (!existingKeys.has(item.id) && (document.isVerified || document.isPublished)) {
      verificationErrors.push(`${item.id}: newly imported record must remain unpublished and unverified`);
    }
  }

  if (verificationErrors.length > 0) {
    throw new Error(`Migration verification failed:\n${verificationErrors.join("\n")}`);
  }

  console.log(
    `Academic repository migration verified: ${LEGACY_ACADEMIC_DOCUMENTS.length - existingKeys.size} imported, ${existingKeys.size} already present, ${migratedDocuments.length} total.`
  );
}

main()
  .catch((error: unknown) => {
    console.error("Academic repository migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
