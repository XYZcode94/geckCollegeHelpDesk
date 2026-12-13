import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_PROGRESSION_POLICY,
  formatBatchSpan,
  isValidSemester,
  partitionEligibleStudents,
  resolveSignupSemester,
  validateBulkPromotionPayload,
  validateConfigUpdatePayload,
  validateCorrectionSubmitPayload,
} from "../src/lib/academicProgressionRules";

test("resolveSignupSemester assigns configured semester for regular, lateral, and new batches", () => {
  const res2026Reg = resolveSignupSemester(DEFAULT_PROGRESSION_POLICY, 2026, "REGULAR");
  assert.equal(res2026Reg.valid, true);
  assert.equal(res2026Reg.semester, 1);
  assert.equal(res2026Reg.academicYear, "2026-2030");

  const res2025Lat = resolveSignupSemester(DEFAULT_PROGRESSION_POLICY, 2025, "LATERAL_ENTRY");
  assert.equal(res2025Lat.valid, true);
  assert.equal(res2025Lat.semester, 5);
  assert.equal(res2025Lat.academicYear, "2025-2028");

  // Reject client tampering outside strict configured batch semester
  const tampered = resolveSignupSemester(DEFAULT_PROGRESSION_POLICY, 2026, "REGULAR", 7);
  assert.equal(tampered.valid, false);

  // Supports newly configured 2027 intake batch without code edits
  const policyWith2027 = {
    ...DEFAULT_PROGRESSION_POLICY,
    batchRules: [
      {
        admissionYear: 2027,
        regularSemester: 1,
        lateralSemester: 3,
        batchDurationRegular: 4,
        batchDurationLateral: 3,
        allowRegistration: true,
        progressionMode: "CONFIGURED" as const,
      },
      ...DEFAULT_PROGRESSION_POLICY.batchRules,
    ],
  };
  const res2027 = resolveSignupSemester(policyWith2027, 2027, "REGULAR");
  assert.equal(res2027.valid, true);
  assert.equal(res2027.semester, 1);
  assert.equal(formatBatchSpan(2027, "REGULAR"), "2027-2031");
});

test("resolveSignupSemester handles closed batches and EXCEPTIONAL delayed/custom cohorts", () => {
  const customPolicy = {
    activeSession: "2026-2027",
    semesterCycle: "EVEN" as const,
    batchRules: [
      {
        admissionYear: 2024,
        regularSemester: 4,
        lateralSemester: 6,
        batchDurationRegular: 4,
        batchDurationLateral: 3,
        allowRegistration: true,
        progressionMode: "EXCEPTIONAL" as const,
      },
      {
        admissionYear: 2021,
        regularSemester: 8,
        lateralSemester: 8,
        batchDurationRegular: 4,
        batchDurationLateral: 3,
        allowRegistration: false,
        progressionMode: "HOLD" as const,
      },
    ],
  };

  // Exceptional batch allows valid backlog/delayed semester 3
  const delayed = resolveSignupSemester(customPolicy, 2024, "REGULAR", 3);
  assert.equal(delayed.valid, true);
  assert.equal(delayed.semester, 3);
  assert.equal(delayed.mode, "EXCEPTIONAL");

  // Closed cohort rejects signup cleanly
  const closed = resolveSignupSemester(customPolicy, 2021, "REGULAR");
  assert.equal(closed.valid, false);
});

test("validateBulkPromotionPayload enforces 1..8 bounds, distinct semesters, and idempotency", () => {
  const badRange = validateBulkPromotionPayload({
    dryRun: true,
    department: "ALL",
    fromSemester: 8,
    toSemester: 9,
  });
  assert.equal(badRange.valid, false);

  const sameSem = validateBulkPromotionPayload({
    dryRun: true,
    department: "ALL",
    fromSemester: 4,
    toSemester: 4,
  });
  assert.equal(sameSem.valid, false);

  const missingKey = validateBulkPromotionPayload({
    dryRun: false,
    department: "Computer Science & Engineering",
    admissionYear: 2024,
    fromSemester: 4,
    toSemester: 5,
  });
  assert.equal(missingKey.valid, false);

  const validExec = validateBulkPromotionPayload({
    dryRun: false,
    department: "Computer Science & Engineering",
    admissionYear: 2024,
    fromSemester: 4,
    toSemester: 5,
    excludedStudentIds: ["stu-2"],
    idempotencyKey: "bulk-2026-cse-4-5-001",
  });
  assert.equal(validExec.valid, true);
  if (validExec.valid) {
    assert.deepEqual(validExec.data.excludedStudentIds, ["stu-2"]);
  }
});

test("partitionEligibleStudents retains backlog/break exclusions safely", () => {
  const students = [
    { id: "stu-1", rollNo: "24CSE01" },
    { id: "stu-2", rollNo: "24CSE02" },
    { id: "stu-3", rollNo: "24CSE03" },
  ];
  const { eligible, excluded } = partitionEligibleStudents(students, ["stu-2"]);
  assert.deepEqual(
    eligible.map((s) => s.id),
    ["stu-1", "stu-3"]
  );
  assert.deepEqual(
    excluded.map((s) => s.id),
    ["stu-2"]
  );
});

test("validateConfigUpdatePayload & validateCorrectionSubmitPayload validate constraints", () => {
  assert.equal(isValidSemester(1), true);
  assert.equal(isValidSemester(8), true);
  assert.equal(isValidSemester(0), false);
  assert.equal(isValidSemester(9), false);

  const badSession = validateConfigUpdatePayload({
    activeSession: "2026-2029",
    semesterCycle: "ODD",
    batchRules: DEFAULT_PROGRESSION_POLICY.batchRules,
  });
  assert.equal(badSession.valid, false);

  const goodConfig = validateConfigUpdatePayload(DEFAULT_PROGRESSION_POLICY);
  assert.equal(goodConfig.valid, true);

  const sameSemReport = validateCorrectionSubmitPayload(
    { requestedSemester: 4, reason: "Promoted last term but portal shows old." },
    4
  );
  assert.equal(sameSemReport.valid, false);

  const shortReason = validateCorrectionSubmitPayload(
    { requestedSemester: 5, reason: "wrong" },
    4
  );
  assert.equal(shortReason.valid, false);

  const validReport = validateCorrectionSubmitPayload(
    {
      requestedSemester: 5,
      reason: "Completed Semester 4 examinations in June 2026; currently enrolled in Sem 5.",
    },
    4
  );
  assert.equal(validReport.valid, true);
});
