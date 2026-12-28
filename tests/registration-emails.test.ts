import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDedupeKey,
  buildRegistrationEmailContent,
  dispatchRegistrationEmail,
  type EmailLogAdapter,
  type RegistrationEmailTemplate,
} from "../src/lib/registrationEmails";

function createMemoryLogAdapter() {
  const sent = new Set<string>();
  const records: { dedupeKey: string; status: string; errorMessage?: string }[] = [];
  const adapter: EmailLogAdapter = {
    hasSent: async (key) => sent.has(key),
    record: async (entry) => {
      records.push({
        dedupeKey: entry.dedupeKey,
        status: entry.status,
        errorMessage: entry.errorMessage,
      });
      if (entry.status === "SENT") sent.add(entry.dedupeKey);
    },
  };
  return { adapter, records };
}

test("all 6 lifecycle email templates render ref ID, status, remarks, and escape HTML", () => {
  const templates: RegistrationEmailTemplate[] = [
    "APPLICATION_SUBMITTED",
    "APPLICATION_UNDER_REVIEW",
    "APPLICATION_NEEDS_CORRECTION",
    "APPLICATION_APPROVED_ACCOUNT_CREATED",
    "APPLICATION_REJECTED",
    "APPLICATION_CANCELLED",
  ];

  for (const template of templates) {
    const { subject, html } = buildRegistrationEmailContent({
      template,
      recipientEmail: "student@example.com",
      studentName: "<script>alert(1)</script> Aarav",
      applicationRef: "APP-2026-001122",
      status: template.replace("APPLICATION_", ""),
      remarks: "Check uploaded allotment letter.",
      dedupeKey: buildDedupeKey("APP-2026-001122", template),
    });
    assert.ok(subject.includes("APP-2026-001122"));
    assert.ok(html.includes("APP-2026-001122"));
    assert.ok(html.includes("Check uploaded allotment letter."));
    assert.ok(!html.includes("<script>"));
  }
});

test("dispatchRegistrationEmail prevents duplicate emails with dedupeKey", async () => {
  const { adapter, records } = createMemoryLogAdapter();
  let sendCount = 0;

  const payload = {
    template: "APPLICATION_APPROVED_ACCOUNT_CREATED" as const,
    recipientEmail: "student@example.com",
    studentName: "Aarav Kumar",
    applicationRef: "APP-2026-AAA111",
    status: "APPROVED",
    dedupeKey: buildDedupeKey("APP-2026-AAA111", "APPLICATION_APPROVED_ACCOUNT_CREATED"),
  };

  const first = await dispatchRegistrationEmail(payload, {
    logAdapter: adapter,
    transport: async () => {
      sendCount += 1;
    },
  });
  const second = await dispatchRegistrationEmail(payload, {
    logAdapter: adapter,
    transport: async () => {
      sendCount += 1;
    },
  });

  assert.equal(first.sent, true);
  assert.equal(first.status, "SENT");
  assert.equal(second.sent, false);
  assert.equal(second.deduplicated, true);
  assert.equal(second.status, "SKIPPED_DUPLICATE");
  assert.equal(sendCount, 1);
  assert.equal(records.length, 1);
});

test("dispatchRegistrationEmail handles SMTP errors without throwing and logs FAILED", async () => {
  const { adapter, records } = createMemoryLogAdapter();
  const payload = {
    template: "APPLICATION_REJECTED" as const,
    recipientEmail: "student@example.com",
    studentName: "Aarav Kumar",
    applicationRef: "APP-2026-BBB222",
    status: "REJECTED",
    remarks: "Invalid registration document.",
    dedupeKey: buildDedupeKey("APP-2026-BBB222", "APPLICATION_REJECTED"),
  };

  const result = await dispatchRegistrationEmail(payload, {
    logAdapter: adapter,
    transport: async () => {
      throw new Error("SMTP connection timeout");
    },
  });

  assert.equal(result.sent, false);
  assert.equal(result.status, "FAILED");
  assert.ok(result.errorMessage?.includes("SMTP connection timeout"));
  assert.equal(records.length, 1);
  assert.equal(records[0].status, "FAILED");
});
