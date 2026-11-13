import assert from "node:assert/strict";
import test from "node:test";
import {
  buildPublicTimetableWhere,
  canManageTimetableDepartment,
  canPublishTimetable,
  timetableCreateInputSchema,
  timetableFilterSchema,
  timetableInputSchema,
} from "../src/lib/timetables";
import {
  TIMETABLE_ADMISSION_BATCHES,
  TIMETABLE_DAYS,
} from "../src/types/timetable";
import { ACADEMIC_BRANCHES, ACADEMIC_SEMESTERS } from "../src/types/academic-document";

const period = {
  day: "MONDAY",
  slot: 1,
  time: "10:00 AM - 11:00 AM",
  subject: "Institution-entered subject",
  code: "SUBJECT-101",
  faculty: "Assigned Faculty",
  room: "LH-1",
  isLab: false,
};

function input(overrides: Record<string, unknown> = {}) {
  return {
    branch: "CSE",
    academicYear: "2026-2027",
    admissionBatch: "2023",
    semester: 1,
    effectiveFrom: null,
    classCoordinator: null,
    roomNo: null,
    pdfUrl: "https://cdn.example.edu/routine.pdf",
    pdfName: "routine.pdf",
    isVerified: true,
    periods: [period],
    ...overrides,
  };
}

test("accepts every requested admission batch, branch, and semester", () => {
  for (const admissionBatch of TIMETABLE_ADMISSION_BATCHES) {
    assert.equal(timetableCreateInputSchema.safeParse(input({ admissionBatch })).success, true);
  }
  for (const branch of ACADEMIC_BRANCHES) {
    assert.equal(timetableCreateInputSchema.safeParse(input({ branch })).success, true);
  }
  for (const semester of ACADEMIC_SEMESTERS) {
    assert.equal(timetableCreateInputSchema.safeParse(input({ semester })).success, true);
  }
  for (const day of TIMETABLE_DAYS) {
    assert.equal(
      timetableCreateInputSchema.safeParse(input({ periods: [{ ...period, day }] })).success,
      true
    );
  }
});

test("rejects invalid batches, academic years, semesters, and duplicate day slots", () => {
  assert.equal(timetableCreateInputSchema.safeParse(input({ admissionBatch: "2022" })).success, false);
  assert.equal(timetableCreateInputSchema.safeParse(input({ academicYear: "2026-2028" })).success, false);
  assert.equal(timetableCreateInputSchema.safeParse(input({ semester: 9 })).success, false);
  assert.equal(
    timetableCreateInputSchema.safeParse(input({ periods: [period, { ...period, subject: "Duplicate" }] })).success,
    false
  );
  assert.equal(timetableInputSchema.safeParse(input({ admissionBatch: null })).success, true);
});

test("public filters always exclude drafts, archived entries, and unassigned legacy rows", () => {
  assert.deepEqual(buildPublicTimetableWhere({}), {
    isPublished: true,
    archivedAt: null,
    isVerified: true,
    pdfUrl: { not: null },
    periods: { some: {} },
    admissionBatch: { in: TIMETABLE_ADMISSION_BATCHES },
  });
  assert.deepEqual(buildPublicTimetableWhere({ academicYear: "2026-2027", admissionBatch: "2025" }), {
    isPublished: true,
    archivedAt: null,
    isVerified: true,
    pdfUrl: { not: null },
    periods: { some: {} },
    admissionBatch: "2025",
    academicYear: "2026-2027",
  });
  assert.equal(timetableFilterSchema.safeParse({ admissionBatch: "2027" }).success, true);
  assert.equal(timetableFilterSchema.safeParse({ admissionBatch: "202" }).success, false);
});

test("HOD timetable operations stay within the assigned department", () => {
  assert.equal(canManageTimetableDepartment("HOD", "dept-cse", "dept-cse"), true);
  assert.equal(canManageTimetableDepartment("HOD", "dept-cse", "dept-ece"), false);
  assert.equal(canManageTimetableDepartment("HOD", null, "dept-cse"), false);
  assert.equal(canManageTimetableDepartment("WEBMASTER", null, "dept-ece"), true);
});

test("publishing requires a supported batch, verified PDF, and at least one period", () => {
  const ready = {
    academicYear: "2026-2027",
    admissionBatch: "2023",
    isVerified: true,
    pdfUrl: "/documents/routine.pdf",
    periods: [period],
  };
  assert.equal(canPublishTimetable(ready), true);
  assert.equal(canPublishTimetable({ ...ready, admissionBatch: null }), false);
  assert.equal(canPublishTimetable({ ...ready, isVerified: false }), false);
  assert.equal(canPublishTimetable({ ...ready, pdfUrl: null }), false);
  assert.equal(canPublishTimetable({ ...ready, periods: [] }), false);
});

test("PDF URLs must be safe and end in a PDF path", () => {
  assert.equal(timetableCreateInputSchema.safeParse(input({ pdfUrl: "/routines/current.pdf" })).success, true);
  assert.equal(timetableCreateInputSchema.safeParse(input({ pdfUrl: "http://example.edu/routine.pdf" })).success, false);
  assert.equal(timetableCreateInputSchema.safeParse(input({ pdfUrl: "https://example.edu/routine.png" })).success, false);
});
