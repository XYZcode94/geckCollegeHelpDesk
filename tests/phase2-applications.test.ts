import test from "node:test";
import assert from "node:assert/strict";
import {
  deriveNextAction,
  formatApplicationStatusPayload,
} from "../src/lib/applicationService";
import {
  buildDedupeKey,
  dispatchRegistrationEmail,
  type EmailLogAdapter,
} from "../src/lib/registrationEmails";
import { evaluateDuplicateConflict } from "../src/lib/studentRegistration";

function makeBaseApp(overrides: Partial<Parameters<typeof formatApplicationStatusPayload>[0]> = {}) {
  const now = new Date("2026-12-28T05:00:00.000Z");
  return {
    id: "app_1",
    applicationRef: "APP-2026-123456",
    fullName: "Aarav Kumar",
    regNo: "23105116001",
    rollNo: "23-CSE-01",
    email: "aarav@example.com",
    phone: "9876543210",
    gender: "MALE",
    department: "Computer Science & Engineering",
    branch: "Computer Science & Engineering",
    admissionType: "REGULAR",
    admissionYear: 2023,
    currentSemester: 5,
    academicYear: "2023-2027",
    residenceType: "DAY_SCHOLAR",
    hostelName: null,
    roomNumber: null,
    profileImage: "https://res.cloudinary.com/demo/image/upload/v1/p.webp",
    documents: [],
    status: "PENDING" as const,
    flaggedFields: [],
    staffRemarks: null,
    rejectionReason: null,
    reRegistrationBlocked: false,
    reviewedByName: null,
    reviewedAt: null,
    approvedStudentId: null,
    accountCreatedAt: null,
    submittedAt: now,
    updatedAt: now,
    auditLogs: [],
    ...overrides,
  };
}

test("family-shared phone number alone does not block sibling registration", () => {
  const res = evaluateDuplicateConflict({
    input: {
      regNo: "23105116099",
      rollNo: "23-CSE-99",
      email: "sibling@example.com",
      phone: "9876543210",
    },
    existingStudent: {
      regNo: "23105116001",
      rollNo: "23-CSE-01",
      email: "firstchild@example.com",
      phone: "9876543210",
    },
  });
  assert.equal(res.conflict, false);
  assert.equal(res.warnings?.length, 1);
});

test("distinguishes APPROVED without account from APPROVED with ACCOUNT_CREATED", () => {
  const pendingAccount = formatApplicationStatusPayload(
    makeBaseApp({ status: "APPROVED", approvedStudentId: null, accountCreatedAt: null })
  );
  assert.equal(pendingAccount.accountCreated, false);
  assert.equal(pendingAccount.displayStatus, "APPROVED_PENDING_ACCOUNT");
  assert.ok(pendingAccount.nextAction.includes("finalizing"));

  const created = formatApplicationStatusPayload(
    makeBaseApp({
      status: "APPROVED",
      approvedStudentId: "stu_1",
      accountCreatedAt: new Date("2026-12-28T06:00:00.000Z"),
    })
  );
  assert.equal(created.accountCreated, true);
  assert.equal(created.displayStatus, "APPROVED");
  assert.ok(created.nextAction.includes("sign in"));
});

test("formatApplicationStatusPayload sets canEdit strictly for PENDING and NEEDS_CORRECTION", () => {
  assert.equal(formatApplicationStatusPayload(makeBaseApp({ status: "PENDING" })).canEdit, true);
  assert.equal(formatApplicationStatusPayload(makeBaseApp({ status: "NEEDS_CORRECTION" })).canEdit, true);
  assert.equal(formatApplicationStatusPayload(makeBaseApp({ status: "UNDER_REVIEW" })).canEdit, false);
  assert.equal(formatApplicationStatusPayload(makeBaseApp({ status: "APPROVED" })).canEdit, false);
  assert.equal(formatApplicationStatusPayload(makeBaseApp({ status: "REJECTED" })).canEdit, false);
  assert.equal(formatApplicationStatusPayload(makeBaseApp({ status: "CANCELLED" })).canEdit, false);
});

test("formatApplicationStatusPayload never exposes passwordHash", () => {
  const rawWithSecret = {
    ...makeBaseApp(),
    passwordHash: "$2a$12$secret",
  } as Parameters<typeof formatApplicationStatusPayload>[0];
  const formatted = formatApplicationStatusPayload(rawWithSecret) as Record<string, unknown>;
  assert.equal("passwordHash" in formatted, false);
});

test("failed email can be safely retried with same dedupeKey, while SENT email is skipped", async () => {
  const statusMap = new Map<string, "SENT" | "FAILED">();
  let attempts = 0;
  const adapter: EmailLogAdapter = {
    hasSent: async (k) => statusMap.get(k) === "SENT",
    record: async (entry) => {
      statusMap.set(entry.dedupeKey, entry.status);
    },
  };

  const payload = {
    template: "APPLICATION_APPROVED_ACCOUNT_CREATED" as const,
    recipientEmail: "aarav@example.com",
    studentName: "Aarav Kumar",
    applicationRef: "APP-2026-RETRY1",
    status: "APPROVED",
    dedupeKey: buildDedupeKey("APP-2026-RETRY1", "APPLICATION_APPROVED_ACCOUNT_CREATED"),
  };

  // Attempt 1: SMTP fails
  const r1 = await dispatchRegistrationEmail(payload, {
    logAdapter: adapter,
    transport: async () => {
      attempts += 1;
      throw new Error("Transient SMTP timeout");
    },
  });
  assert.equal(r1.status, "FAILED");
  assert.equal(attempts, 1);

  // Attempt 2: Retry succeeds
  const r2 = await dispatchRegistrationEmail(payload, {
    logAdapter: adapter,
    transport: async () => {
      attempts += 1;
    },
  });
  assert.equal(r2.status, "SENT");
  assert.equal(attempts, 2);

  // Attempt 3: Already SENT -> deduplicated!
  const r3 = await dispatchRegistrationEmail(payload, {
    logAdapter: adapter,
    transport: async () => {
      attempts += 1;
    },
  });
  assert.equal(r3.status, "SKIPPED_DUPLICATE");
  assert.equal(r3.deduplicated, true);
  assert.equal(attempts, 2);
});

test("deriveNextAction accurately describes rejected blocked vs cleared state", () => {
  const blocked = deriveNextAction({
    status: "REJECTED",
    accountCreated: false,
    reRegistrationBlocked: true,
  });
  assert.ok(blocked.includes("blocked until cleared"));

  const cleared = deriveNextAction({
    status: "REJECTED",
    accountCreated: false,
    reRegistrationBlocked: false,
  });
  assert.ok(cleared.includes("submit a fresh application"));
});
