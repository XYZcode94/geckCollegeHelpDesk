import assert from "node:assert/strict";
import test from "node:test";
import {
  apiError,
  apiOk,
  handleApiError,
  redactSensitive,
} from "../src/lib/api-response";

test("redactSensitive masks credentials, tokens, passwords, and OTPs", () => {
  const input = {
    email: "admin@geckishanganj.ac.in",
    password: "super-secret-password",
    accessToken: "jwt-123",
    nested: {
      otp: "123456",
      authorization: "Bearer xyz",
      safeField: "hello",
    },
  };
  const redacted = redactSensitive(input) as Record<string, unknown>;
  assert.equal(redacted.email, "admin@geckishanganj.ac.in");
  assert.equal(redacted.password, "[REDACTED]");
  assert.equal(redacted.accessToken, "[REDACTED]");
  const nested = redacted.nested as Record<string, unknown>;
  assert.equal(nested.otp, "[REDACTED]");
  assert.equal(nested.authorization, "[REDACTED]");
  assert.equal(nested.safeField, "hello");
});

test("apiOk preserves success and data fields", async () => {
  const res = apiOk({ items: [1, 2] }, { message: "Loaded", status: 200 });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.message, "Loaded");
  assert.deepEqual(body.items, [1, 2]);
});

test("apiError keeps backward-compatible message and error keys", async () => {
  const res = apiError({
    code: "BAD_REQUEST",
    message: "Invalid input.",
    status: 400,
    retryable: false,
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.success, false);
  assert.equal(body.code, "BAD_REQUEST");
  assert.equal(body.message, "Invalid input.");
  assert.equal(body.error, "Invalid input.");
  assert.equal(body.retryable, false);
  assert.match(body.requestId, /^req_[0-9a-f]{12}$/);
});

test("handleApiError maps Prisma P2002/P2025/P2003/P1001 safely", async () => {
  const origErr = console.error;
  console.error = () => {};
  try {
    const dup = await handleApiError({ code: "P2002" }, { operation: "test" });
    assert.equal(dup.status, 409);
    assert.equal((await dup.json()).code, "CONFLICT");

    const notFound = await handleApiError({ code: "P2025" }, { operation: "test" });
    assert.equal(notFound.status, 404);
    assert.equal((await notFound.json()).code, "NOT_FOUND");

    const fk = await handleApiError({ code: "P2003" }, { operation: "test" });
    assert.equal(fk.status, 409);
    assert.equal((await fk.json()).code, "FK_CONFLICT");

    const dbDown = await handleApiError({ code: "P1001" }, { operation: "test" });
    assert.equal(dbDown.status, 503);
    const dbBody = await dbDown.json();
    assert.equal(dbBody.code, "DB_UNAVAILABLE");
    assert.equal(dbBody.retryable, true);
  } finally {
    console.error = origErr;
  }
});

test("handleApiError maps Zod-style issues to VALIDATION_ERROR with fieldErrors", async () => {
  const origErr = console.error;
  console.error = () => {};
  try {
    const res = await handleApiError(
      {
        issues: [
          { path: ["email"], message: "Invalid email format" },
          { path: ["phone"], message: "Phone is required" },
        ],
      },
      { operation: "signup" }
    );
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.code, "VALIDATION_ERROR");
    assert.deepEqual(body.fieldErrors, {
      email: "Invalid email format",
      phone: "Phone is required",
    });
  } finally {
    console.error = origErr;
  }
});

test("handleApiError masks unknown internal error messages", async () => {
  const origErr = console.error;
  console.error = () => {};
  try {
    const res = await handleApiError(
      new Error("FATAL: password authentication failed for user postgres"),
      { operation: "login" }
    );
    assert.equal(res.status, 500);
    const body = await res.json();
    assert.equal(body.code, "INTERNAL_ERROR");
    assert.equal(body.retryable, true);
    assert.equal(body.message.includes("postgres"), false);
    assert.equal(body.message.includes("password"), false);
  } finally {
    console.error = origErr;
  }
});
