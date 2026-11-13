import assert from "node:assert/strict";
import test from "node:test";
import { academicDocumentInputSchema } from "../src/lib/academic-documents";
import { getAcademicDocumentYear } from "../src/types/academic-document";

test("keeps the year field specific to each repository category", () => {
  assert.equal(
    getAcademicDocumentYear({
      category: "SYLLABUS",
      admissionBatch: "2022",
      examYear: null,
      academicYear: null,
    }),
    "2022"
  );
  assert.equal(
    getAcademicDocumentYear({
      category: "PYQ",
      admissionBatch: null,
      examYear: 2025,
      academicYear: null,
    }),
    "2025"
  );
  assert.equal(
    getAcademicDocumentYear({
      category: "MIDSEM",
      admissionBatch: null,
      examYear: null,
      academicYear: "2024-2025",
    }),
    "2024-2025"
  );
});

test("requires a verified document, a safe URL, and category year before publishing", () => {
  const document = {
    title: "Semester syllabus",
    branch: "CSE",
    semesters: [1, 2],
    category: "SYLLABUS",
    admissionBatch: "2022",
    fileUrl: "/documents/syllabus.pdf",
    isVerified: true,
    isPublished: true,
  };

  assert.equal(academicDocumentInputSchema.safeParse(document).success, true);
  assert.equal(
    academicDocumentInputSchema.safeParse({ ...document, isVerified: false }).success,
    false
  );
  assert.equal(
    academicDocumentInputSchema.safeParse({ ...document, admissionBatch: null }).success,
    false
  );
  assert.equal(
    academicDocumentInputSchema.safeParse({ ...document, fileUrl: "http://example.com/file.pdf" }).success,
    false
  );
});

test("rejects year metadata that belongs to a different category", () => {
  const result = academicDocumentInputSchema.safeParse({
    title: "Previous year question paper",
    branch: "ECE",
    semesters: [3],
    category: "PYQ",
    examYear: 2025,
    academicYear: "2024-2025",
  });

  assert.equal(result.success, false);
});
