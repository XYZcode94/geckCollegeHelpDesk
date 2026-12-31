import test from "node:test";
import assert from "node:assert/strict";
import { verifyTurnstileToken } from "../src/lib/turnstile";

function withEnv(vars: Record<string, string | undefined>, fn: () => Promise<void>) {
  return async () => {
    const prev: Record<string, string | undefined> = {};
    for (const [k, v] of Object.entries(vars)) {
      prev[k] = process.env[k];
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
    try {
      await fn();
    } finally {
      for (const [k, v] of Object.entries(prev)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  };
}

const PROD_SECRET = "0x4AAAAAAA_fake_prod_secret_for_unit_test";

test("skips verification when TURNSTILE_ENABLED=false", withEnv({
  TURNSTILE_ENABLED: "false",
  TURNSTILE_SECRET_KEY: PROD_SECRET,
}, async () => {
  const res = await verifyTurnstileToken({ token: undefined, expectedAction: "student_login" });
  assert.equal(res.success, true);
  assert.equal(res.code, "DISABLED");
}));

test("rejects missing token when enabled", withEnv({
  TURNSTILE_ENABLED: "true",
  TURNSTILE_SECRET_KEY: PROD_SECRET,
}, async () => {
  const res = await verifyTurnstileToken({ token: "", expectedAction: "student_login" });
  assert.equal(res.success, false);
  assert.equal(res.status, 400);
  assert.equal(res.code, "MISSING_TOKEN");
}));

test("accepts valid token with matching hostname and action", withEnv({
  TURNSTILE_ENABLED: "true",
  TURNSTILE_SECRET_KEY: PROD_SECRET,
  TURNSTILE_ALLOWED_HOSTNAMES: "geckcollegehelpdesk.vercel.app",
}, async () => {
  const res = await verifyTurnstileToken({
    token: "valid-token-123",
    expectedAction: "student_login",
    fetchImpl: async () =>
      new Response(JSON.stringify({
        success: true,
        hostname: "geckcollegehelpdesk.vercel.app",
        action: "student_login",
      }), { status: 200 }),
  });
  assert.equal(res.success, true);
  assert.equal(res.code, "OK");
}));

test("rejects expired or reused token (timeout-or-duplicate)", withEnv({
  TURNSTILE_ENABLED: "true",
  TURNSTILE_SECRET_KEY: PROD_SECRET,
}, async () => {
  const res = await verifyTurnstileToken({
    token: "reused-token",
    expectedAction: "email_otp_send",
    fetchImpl: async () =>
      new Response(JSON.stringify({
        success: false,
        "error-codes": ["timeout-or-duplicate"],
      }), { status: 200 }),
  });
  assert.equal(res.success, false);
  assert.equal(res.status, 403);
  assert.equal(res.code, "TOKEN_EXPIRED_OR_REUSED");
}));

test("rejects invalid token", withEnv({
  TURNSTILE_ENABLED: "true",
  TURNSTILE_SECRET_KEY: PROD_SECRET,
}, async () => {
  const res = await verifyTurnstileToken({
    token: "bad-token",
    expectedAction: "contact_submit",
    fetchImpl: async () =>
      new Response(JSON.stringify({
        success: false,
        "error-codes": ["invalid-input-response"],
      }), { status: 200 }),
  });
  assert.equal(res.success, false);
  assert.equal(res.status, 403);
  assert.equal(res.code, "INVALID_TOKEN");
}));

test("rejects hostname mismatch", withEnv({
  TURNSTILE_ENABLED: "true",
  TURNSTILE_SECRET_KEY: PROD_SECRET,
  TURNSTILE_ALLOWED_HOSTNAMES: "geckcollegehelpdesk.vercel.app",
}, async () => {
  const res = await verifyTurnstileToken({
    token: "wrong-host-token",
    expectedAction: "student_login",
    fetchImpl: async () =>
      new Response(JSON.stringify({
        success: true,
        hostname: "evil.example.net",
        action: "student_login",
      }), { status: 200 }),
  });
  assert.equal(res.success, false);
  assert.equal(res.status, 403);
  assert.equal(res.code, "HOSTNAME_MISMATCH");
}));

test("rejects action mismatch", withEnv({
  TURNSTILE_ENABLED: "true",
  TURNSTILE_SECRET_KEY: PROD_SECRET,
  TURNSTILE_ALLOWED_HOSTNAMES: "geckcollegehelpdesk.vercel.app",
}, async () => {
  const res = await verifyTurnstileToken({
    token: "wrong-action-token",
    expectedAction: "admin_login",
    fetchImpl: async () =>
      new Response(JSON.stringify({
        success: true,
        hostname: "geckcollegehelpdesk.vercel.app",
        action: "contact_submit",
      }), { status: 200 }),
  });
  assert.equal(res.success, false);
  assert.equal(res.status, 403);
  assert.equal(res.code, "ACTION_MISMATCH");
}));

test("fails closed (503) when Cloudflare Siteverify is unreachable", withEnv({
  TURNSTILE_ENABLED: "true",
  TURNSTILE_SECRET_KEY: PROD_SECRET,
}, async () => {
  const res = await verifyTurnstileToken({
    token: "any-token",
    expectedAction: "student_login",
    fetchImpl: async () => {
      throw new Error("network down");
    },
  });
  assert.equal(res.success, false);
  assert.equal(res.status, 503);
  assert.equal(res.code, "SERVICE_UNAVAILABLE");
}));
