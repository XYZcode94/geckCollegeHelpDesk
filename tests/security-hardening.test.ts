import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { SignJWT } from "jose";

import prisma from "../src/lib/prisma";
import { getJwtSecret } from "../src/lib/auth";
import { proxy } from "../src/proxy";
import {
  enforceRateLimit,
  getClientIp,
  hashRateLimitKey,
  RATE_LIMIT_CONFIGS,
  rateLimitResponse,
  resetInMemoryRateLimits,
} from "../src/lib/rateLimit";
import { MAX_OTP_ATTEMPTS, saveOTP, verifyOTP } from "../src/lib/otpUtils";
import { POST as sendOtpPost } from "../src/app/api/auth/otp/send/route";
import { POST as adminLoginPost } from "../src/app/api/admin/login/route";
import { POST as staffLoginPost } from "../src/app/api/staff/login/route";
import { POST as studentLoginPost } from "../src/app/api/auth/login/route";
import { POST as uploadPost } from "../src/app/api/upload/route";
import { POST as contactPost } from "../src/app/api/contact/route";

process.env.JWT_SECRET =
  process.env.JWT_SECRET || "jwt_test_secret_32_characters_minimum!!!!!!";
process.env.STUDENT_SESSION_SECRET =
  process.env.STUDENT_SESSION_SECRET || "student_test_secret_32_characters_minimum!!";
process.env.STAFF_SESSION_SECRET =
  process.env.STAFF_SESSION_SECRET || "staff_test_secret_32_characters_minimum!!!!";
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;

type OtpRow = {
  id: string;
  email: string;
  otpHash: string;
  attempts: number;
  expiresAt: Date;
};

type OtpWhere = {
  id?: string;
  email?: string;
  otpHash?: string;
  expiresAt?: { gt?: Date };
  attempts?: { lt?: number; gte?: number };
};

type OtpUpsertArgs = {
  where: { email: string };
  update: Partial<Pick<OtpRow, "otpHash" | "attempts" | "expiresAt">>;
  create: Omit<OtpRow, "id">;
};

type OtpUpdateManyArgs = {
  where: OtpWhere;
  data: { attempts?: { increment?: number } };
};

type OtpDeleteManyArgs = {
  where: OtpWhere;
};

function installMockOtpTable() {
  const rows = new Map<string, OtpRow>();
  let nextId = 1;
  const prismaMutable = prisma as unknown as {
    otpVerification: {
      upsert: (args: OtpUpsertArgs) => Promise<OtpRow>;
      findUnique: (args: { where: { email: string } }) => Promise<OtpRow | null>;
      updateMany: (args: OtpUpdateManyArgs) => Promise<{ count: number }>;
      deleteMany: (args: OtpDeleteManyArgs) => Promise<{ count: number }>;
    };
  };
  const original = prismaMutable.otpVerification;

  const mockTable = {
    async upsert(args: OtpUpsertArgs) {
      const existing = rows.get(args.where.email);
      if (existing) {
        const updated: OtpRow = { ...existing, ...args.update };
        rows.set(args.where.email, updated);
        return updated;
      }
      const created: OtpRow = {
        id: `otp_${nextId++}`,
        email: args.create.email,
        otpHash: args.create.otpHash,
        attempts: args.create.attempts ?? 0,
        expiresAt: args.create.expiresAt,
      };
      rows.set(created.email, created);
      return created;
    },
    async findUnique(args: { where: { email: string } }) {
      const row = rows.get(args.where.email);
      return row ? { ...row } : null;
    },
    async updateMany(args: OtpUpdateManyArgs) {
      let count = 0;
      for (const row of rows.values()) {
        if (args.where.id && row.id !== args.where.id) continue;
        if (args.where.otpHash && row.otpHash !== args.where.otpHash) continue;
        if (args.where.expiresAt?.gt && !(row.expiresAt > args.where.expiresAt.gt)) continue;
        if (
          args.where.attempts?.lt !== undefined &&
          !(row.attempts < args.where.attempts.lt)
        ) {
          continue;
        }
        if (args.data.attempts?.increment) {
          row.attempts += args.data.attempts.increment;
        }
        count++;
      }
      return { count };
    },
    async deleteMany(args: OtpDeleteManyArgs) {
      let count = 0;
      for (const [email, row] of rows.entries()) {
        if (args.where.id && row.id !== args.where.id) continue;
        if (args.where.otpHash && row.otpHash !== args.where.otpHash) continue;
        if (args.where.expiresAt?.gt && !(row.expiresAt > args.where.expiresAt.gt)) continue;
        if (
          args.where.attempts?.gte !== undefined &&
          !(row.attempts >= args.where.attempts.gte)
        ) {
          continue;
        }
        rows.delete(email);
        count++;
      }
      return { count };
    },
  };

  prismaMutable.otpVerification = mockTable;
  return {
    rows,
    restore() {
      prismaMutable.otpVerification = original;
    },
  };
}

test("proxy allows both ADMIN and SUPER_ADMIN tokens on /admin routes", async () => {
  for (const role of ["ADMIN", "SUPER_ADMIN"] as const) {
    const token = await new SignJWT({
      id: `adm_${role}`,
      employeeId: "EMP-1",
      email: "admin@gec.ac.in",
      fullName: "Test Admin",
      role,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(getJwtSecret());

    const req = new NextRequest("https://example.com/admin", {
      headers: { cookie: `admin_session=${token}` },
    });
    const res = await proxy(req);
    assert.equal(res.headers.get("location"), null, `${role} should not redirect from /admin`);

    const loginReq = new NextRequest("https://example.com/admin/login", {
      headers: { cookie: `admin_session=${token}` },
    });
    const loginRes = await proxy(loginReq);
    assert.equal(
      loginRes.headers.get("location"),
      "https://example.com/admin",
      `${role} should redirect from /admin/login to /admin`
    );
  }

  const badToken = await new SignJWT({ id: "u1", role: "STAFF" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(getJwtSecret());
  const badReq = new NextRequest("https://example.com/admin", {
    headers: { cookie: `admin_session=${badToken}` },
  });
  const badRes = await proxy(badReq);
  assert.equal(badRes.headers.get("location"), "https://example.com/admin/login");
});

test("rate limiter enforces sliding window caps and returns 429 headers", async () => {
  resetInMemoryRateLimits();
  assert.equal(
    getClientIp(new Request("https://example.com", { headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" } })),
    "1.2.3.4"
  );
  assert.notEqual(hashRateLimitKey("user@example.com"), "user@example.com");

  const max = RATE_LIMIT_CONFIGS.otpSendEmail.maxRequests;
  for (let i = 0; i < max; i++) {
    const allowed = await enforceRateLimit("otpSendEmail", "student@gec.ac.in");
    assert.equal(allowed.success, true);
  }

  const blocked = await enforceRateLimit("otpSendEmail", "student@gec.ac.in");
  assert.equal(blocked.success, false);
  const res = rateLimitResponse(blocked);
  assert.equal(res.status, 429);
  assert.ok(Number(res.headers.get("Retry-After")) >= 1);
  assert.equal(res.headers.get("X-RateLimit-Remaining"), "0");
});

test("login and otp/send endpoints return 429 when rate limit is exceeded", async () => {
  resetInMemoryRateLimits();

  // /api/admin/login (IP cap = 10)
  for (let i = 0; i < RATE_LIMIT_CONFIGS.adminLoginIp.maxRequests; i++) {
    const r = await adminLoginPost(
      new Request("https://example.com/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
        body: JSON.stringify({}),
      })
    );
    assert.equal(r.status, 400);
  }
  const admin429 = await adminLoginPost(
    new Request("https://example.com/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({}),
    })
  );
  assert.equal(admin429.status, 429);

  // /api/staff/login (IP cap = 15)
  for (let i = 0; i < RATE_LIMIT_CONFIGS.staffLoginIp.maxRequests; i++) {
    const r = await staffLoginPost(
      new Request("https://example.com/api/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
        body: JSON.stringify({}),
      })
    );
    assert.equal(r.status, 400);
  }
  const staff429 = await staffLoginPost(
    new Request("https://example.com/api/staff/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
      body: JSON.stringify({}),
    })
  );
  assert.equal(staff429.status, 429);

  // /api/auth/login (IP cap = 20)
  for (let i = 0; i < RATE_LIMIT_CONFIGS.loginIp.maxRequests; i++) {
    const r = await studentLoginPost(
      new Request("https://example.com/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.3" },
        body: JSON.stringify({}),
      })
    );
    assert.equal(r.status, 400);
  }
  const student429 = await studentLoginPost(
    new Request("https://example.com/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.3" },
      body: JSON.stringify({}),
    })
  );
  assert.equal(student429.status, 429);

  // /api/auth/otp/send (IP cap = 10)
  for (let i = 0; i < RATE_LIMIT_CONFIGS.otpSendIp.maxRequests; i++) {
    const r = await sendOtpPost(
      new Request("https://example.com/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.4" },
        body: JSON.stringify({}),
      })
    );
    assert.equal(r.status, 400);
  }
  const otp429 = await sendOtpPost(
    new Request("https://example.com/api/auth/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.4" },
      body: JSON.stringify({}),
    })
  );
  assert.equal(otp429.status, 429);
});

test("OTP verification persists hashed codes in DB and enforces atomic 5-attempt lockout", async () => {
  const db = installMockOtpTable();
  try {
    await saveOTP("Student@GEC.ac.in", "123456", 10);
    const stored = db.rows.get("student@gec.ac.in");
    assert.ok(stored);
    assert.notEqual(stored.otpHash, "123456");
    assert.equal(stored.attempts, 0);

    // 4 wrong attempts keep the row alive; 5th wrong attempt locks and deletes it
    for (let i = 0; i < MAX_OTP_ATTEMPTS - 1; i++) {
      const res = await verifyOTP("student@gec.ac.in", "000000");
      assert.equal(res.success, false);
    }
    const lockout = await verifyOTP("student@gec.ac.in", "000000");
    assert.equal(lockout.success, false);
    assert.match(lockout.message, /too many failed attempts/i);
    assert.equal(db.rows.has("student@gec.ac.in"), false);

    // Valid code succeeds once and cannot be replayed
    await saveOTP("student@gec.ac.in", "654321", 10);
    const ok = await verifyOTP("student@gec.ac.in", "654321");
    assert.equal(ok.success, true);
    const replay = await verifyOTP("student@gec.ac.in", "654321");
    assert.equal(replay.success, false);

    // Expired OTP is rejected and removed
    await saveOTP("expired@gec.ac.in", "111111", -1);
    const exp = await verifyOTP("expired@gec.ac.in", "111111");
    assert.equal(exp.success, false);
    assert.match(exp.message, /expired/i);
    assert.equal(db.rows.has("expired@gec.ac.in"), false);

    // Concurrent wrong guesses cannot exceed 5 attempts
    await saveOTP("race@gec.ac.in", "999999", 10);
    await Promise.all(
      Array.from({ length: 12 }, () => verifyOTP("race@gec.ac.in", "000000"))
    );
    assert.equal(db.rows.has("race@gec.ac.in"), false);
  } finally {
    db.restore();
  }
});

test("upload route blocks unauthenticated uploads and folder-normalization bypasses", async () => {
  for (const folder of ["avatars", "custom", "gallery/", "academic-repository.", "timetables "]) {
    const fd = new FormData();
    fd.append("folder", folder);
    fd.append("file", new File(["hello"], "test.png", { type: "image/png" }));
    const res = await uploadPost(
      new Request("https://example.com/api/upload", {
        method: "POST",
        body: fd,
      })
    );
    assert.ok(
      res.status === 401 || res.status === 403,
      `Expected 401/403 for unauthenticated upload to "${folder}", got ${res.status}`
    );
  }
});

test("contact route enforces per-IP rate limiting", async () => {
  resetInMemoryRateLimits();
  for (let i = 0; i < RATE_LIMIT_CONFIGS.contactSubmitIp.maxRequests; i++) {
    const r = await contactPost(
      new Request("https://example.com/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.9" },
        body: JSON.stringify({}),
      })
    );
    assert.equal(r.status, 400);
  }
  const blocked = await contactPost(
    new Request("https://example.com/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.9" },
      body: JSON.stringify({}),
    })
  );
  assert.equal(blocked.status, 429);
});
