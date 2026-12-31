import assert from "node:assert/strict";
import test from "node:test";
import {
  checkWhatsAppReadiness,
  cleanupExpiredPhoneVerificationTokens,
  getPhoneOtpMode,
  isPositiveWhatsAppDelivery,
  normalizePhoneNumber,
  phoneOtpKey,
  resolvePhoneVerificationPolicy,
  sendWhatsAppOTP,
  signPhoneVerificationToken,
  verifyPhoneVerificationToken,
} from "../src/lib/whatsappOtp";

// Ensure deterministic signing secret for tests
process.env.JWT_SECRET =
  process.env.JWT_SECRET || "test-jwt-secret-for-dual-otp-unit-tests-123456";

test("getPhoneOtpMode defaults safely to OPTIONAL and honors REQUIRED", () => {
  assert.equal(getPhoneOtpMode({}), "OPTIONAL");
  assert.equal(getPhoneOtpMode({ PHONE_OTP_MODE: "optional" }), "OPTIONAL");
  assert.equal(getPhoneOtpMode({ PHONE_OTP_MODE: "REQUIRED" }), "REQUIRED");
  assert.equal(getPhoneOtpMode({ PHONE_OTP_MODE: "required" }), "REQUIRED");
  assert.equal(getPhoneOtpMode({ PHONE_OTP_MODE: "invalid" }), "OPTIONAL");
});

test("normalizePhoneNumber validates & normalizes Indian and international numbers", () => {
  const ten = normalizePhoneNumber("9876543210");
  assert.equal(ten.valid, true);
  if (ten.valid) {
    assert.equal(ten.digits, "919876543210");
    assert.equal(ten.display, "+919876543210");
  }

  const plus91 = normalizePhoneNumber("+91 98765-43210");
  assert.equal(plus91.valid, true);
  if (plus91.valid) {
    assert.equal(plus91.digits, "919876543210");
  }

  assert.equal(normalizePhoneNumber("1234567890").valid, false);
  assert.equal(normalizePhoneNumber("abc1234567").valid, false);
  assert.equal(normalizePhoneNumber("98765").valid, false);
  assert.equal(normalizePhoneNumber("").valid, false);
});

test("phoneOtpKey strictly namespaces phone identifiers away from email addresses", () => {
  const key = phoneOtpKey("919876543210");
  assert.equal(key, "phone:919876543210");
  assert.ok(!key.includes("@"));
});

test("resolvePhoneVerificationPolicy implements the full dual-OTP decision matrix", () => {
  // No phone provided -> email only
  const noPhone = resolvePhoneVerificationPolicy({
    phoneProvided: false,
    whatsappAvailable: false,
    mode: "REQUIRED",
  });
  assert.equal(noPhone.required, false);
  assert.equal(noPhone.blocked, false);
  assert.equal(noPhone.canSkip, true);

  // Phone + WhatsApp available -> mandatory in both modes
  const waUpOpt = resolvePhoneVerificationPolicy({
    phoneProvided: true,
    whatsappAvailable: true,
    mode: "OPTIONAL",
  });
  assert.equal(waUpOpt.required, true);
  assert.equal(waUpOpt.canSkip, false);
  assert.equal(waUpOpt.blocked, false);

  // Phone + WhatsApp down + OPTIONAL -> skip allowed, saves as UNVERIFIED
  const waDownOpt = resolvePhoneVerificationPolicy({
    phoneProvided: true,
    whatsappAvailable: false,
    mode: "OPTIONAL",
  });
  assert.equal(waDownOpt.required, false);
  assert.equal(waDownOpt.canSkip, true);
  assert.equal(waDownOpt.blocked, false);
  assert.equal(waDownOpt.fallbackUnverified, true);

  // Phone + WhatsApp down + REQUIRED -> blocked, never silently skipped
  const waDownReq = resolvePhoneVerificationPolicy({
    phoneProvided: true,
    whatsappAvailable: false,
    mode: "REQUIRED",
  });
  assert.equal(waDownReq.required, true);
  assert.equal(waDownReq.canSkip, false);
  assert.equal(waDownReq.blocked, true);
});

test("checkWhatsAppReadiness checks real session readiness, not just HTTP 200", async () => {
  const env = {
    PHONE_OTP_MODE: "OPTIONAL",
    WHATSAPP_OTP_BASE_URL: "https://example-wa.test",
    WHATSAPP_OTP_API_KEY: "secret-key",
    WHATSAPP_OTP_SESSION_ID: "otp-bot-new",
  };

  // HTTP 200 with DISCONNECTED state MUST be treated as unavailable
  const disconnected = await checkWhatsAppReadiness({
    env,
    fetchImpl: async () =>
      new Response(JSON.stringify({ status: "DISCONNECTED" }), { status: 200 }),
  });
  assert.equal(disconnected.available, false);
  assert.equal(disconnected.status, "DISCONNECTED");

  // HTTP 200 with CONNECTED state is ready
  const connected = await checkWhatsAppReadiness({
    env,
    fetchImpl: async () =>
      new Response(JSON.stringify({ status: "CONNECTED" }), { status: 200 }),
  });
  assert.equal(connected.available, true);
  assert.equal(connected.status, "CONNECTED");

  // 401 auth failure handled gracefully without exposing secrets
  const authErr = await checkWhatsAppReadiness({
    env,
    fetchImpl: async () => new Response("Unauthorized", { status: 401 }),
  });
  assert.equal(authErr.available, false);
  assert.equal(authErr.status, "AUTH_ERROR");

  // Network offline / laptop shutdown handled gracefully
  const offline = await checkWhatsAppReadiness({
    env,
    fetchImpl: async () => {
      throw new Error("ECONNREFUSED");
    },
  });
  assert.equal(offline.available, false);
  assert.equal(offline.status, "NETWORK_ERROR");
});

test("sendWhatsAppOTP confirms delivery and rejects failed service payloads", async () => {
  const env = {
    PHONE_OTP_MODE: "REQUIRED",
    WHATSAPP_OTP_BASE_URL: "https://example-wa.test",
    WHATSAPP_OTP_API_KEY: "secret-key",
    WHATSAPP_OTP_SESSION_ID: "otp-bot-new",
  };

  const ok = await sendWhatsAppOTP("919876543210", "482913", "Test", {
    env,
    fetchImpl: async (url) => {
      if (String(url).includes("/api/sessions/") && !String(url).includes("/messages/")) {
        return new Response(JSON.stringify({ status: "WORKING" }), { status: 200 });
      }
      return new Response(JSON.stringify({ success: true, id: "msg_1" }), { status: 200 });
    },
  });
  assert.equal(ok.success, true);
  assert.equal(ok.status, "SENT");

  const rejected = await sendWhatsAppOTP("919876543210", "482913", "Test", {
    env,
    fetchImpl: async (url) => {
      if (String(url).includes("/api/sessions/") && !String(url).includes("/messages/")) {
        return new Response(JSON.stringify({ status: "WORKING" }), { status: 200 });
      }
      return new Response(
        JSON.stringify({ success: false, message: "Number not on WhatsApp" }),
        { status: 200 }
      );
    },
  });
  assert.equal(rejected.success, false);
  assert.equal(rejected.status, "REJECTED");
});

test("phoneVerificationToken binds proof strictly to the verified normalized phone number with unique jti", async () => {
  const token1 = await signPhoneVerificationToken("919876543210");
  const token2 = await signPhoneVerificationToken("919876543210");

  // Matching number succeeds and returns unique jti + expiry
  const valid1 = await verifyPhoneVerificationToken(token1, "919876543210");
  const valid2 = await verifyPhoneVerificationToken(token2, "919876543210");
  assert.equal(valid1.valid, true);
  assert.equal(valid2.valid, true);
  if (valid1.valid && valid2.valid) {
    assert.ok(valid1.jti.length >= 8);
    assert.notEqual(valid1.jti, valid2.jti);
    assert.ok(valid1.expiresAt.getTime() > Date.now());
  }

  // Different number MUST fail (prevents verifying A and submitting B)
  const mismatch = await verifyPhoneVerificationToken(token1, "919999999999");
  assert.equal(mismatch.valid, false);

  // Tampered token MUST fail
  const tampered = await verifyPhoneVerificationToken(`${token1}x`, "919876543210");
  assert.equal(tampered.valid, false);
});

test("isPositiveWhatsAppDelivery rejects empty, HTML, and ambiguous HTTP 200 payloads", () => {
  assert.equal(isPositiveWhatsAppDelivery(null), false);
  assert.equal(isPositiveWhatsAppDelivery({}), false);
  assert.equal(isPositiveWhatsAppDelivery([]), false);
  assert.equal(isPositiveWhatsAppDelivery({ message: "ok" }), false);
  assert.equal(isPositiveWhatsAppDelivery({ success: false, id: "msg_1" }), false);
  assert.equal(isPositiveWhatsAppDelivery({ sent: false }), false);
  assert.equal(isPositiveWhatsAppDelivery({ error: "failed" }), false);

  assert.equal(isPositiveWhatsAppDelivery({ success: true }), true);
  assert.equal(isPositiveWhatsAppDelivery({ sent: true }), true);
  assert.equal(isPositiveWhatsAppDelivery({ id: "msg_123" }), true);
  assert.equal(isPositiveWhatsAppDelivery({ messageId: "wamid.123" }), true);
  assert.equal(isPositiveWhatsAppDelivery({ key: { id: "BAE5123456" } }), true);
  assert.equal(isPositiveWhatsAppDelivery({ data: { id: "nested_1" } }), true);
});

test("sendWhatsAppOTP rejects HTTP 200 HTML proxy page and empty body", async () => {
  const env = {
    PHONE_OTP_MODE: "REQUIRED",
    WHATSAPP_OTP_BASE_URL: "https://example-wa.test",
    WHATSAPP_OTP_API_KEY: "secret-key",
    WHATSAPP_OTP_SESSION_ID: "otp-bot-new",
  };

  const htmlProxy = await sendWhatsAppOTP("919876543210", "482913", "Test", {
    env,
    fetchImpl: async (url) => {
      if (String(url).includes("/api/sessions/") && !String(url).includes("/messages/")) {
        return new Response(JSON.stringify({ status: "CONNECTED" }), { status: 200 });
      }
      return new Response("<html>ngrok warning</html>", {
        status: 200,
        headers: { "Content-Type": "text/html" },
      });
    },
  });
  assert.equal(htmlProxy.success, false);
  assert.equal(htmlProxy.status, "UNCONFIRMED_RESPONSE");

  const empty200 = await sendWhatsAppOTP("919876543210", "482913", "Test", {
    env,
    fetchImpl: async (url) => {
      if (String(url).includes("/api/sessions/") && !String(url).includes("/messages/")) {
        return new Response(JSON.stringify({ status: "CONNECTED" }), { status: 200 });
      }
      return new Response(JSON.stringify({}), { status: 200 });
    },
  });
  assert.equal(empty200.success, false);
  assert.equal(empty200.status, "UNCONFIRMED_RESPONSE");
});

test("cleanupExpiredPhoneVerificationTokens deletes strictly expired rows only", async () => {
  let capturedLt: Date | undefined;
  const fixedNow = new Date("2026-12-30T12:00:00.000Z");
  const deleted = await cleanupExpiredPhoneVerificationTokens(
    {
      consumedPhoneVerificationToken: {
        deleteMany: async (args) => {
          capturedLt = args.where.expiresAt.lt;
          return { count: 4 };
        },
      },
    },
    fixedNow
  );
  assert.equal(deleted, 4);
  assert.equal(capturedLt?.toISOString(), fixedNow.toISOString());
});

test("signPhoneVerificationToken requires JWT_SECRET and does not fall back to STUDENT_SESSION_SECRET", async () => {
  const savedJwt = process.env.JWT_SECRET;
  const savedStudent = process.env.STUDENT_SESSION_SECRET;
  try {
    delete process.env.JWT_SECRET;
    process.env.STUDENT_SESSION_SECRET = "student-only-secret-should-not-be-used";
    await assert.rejects(() => signPhoneVerificationToken("919876543210"), /JWT_SECRET/);
  } finally {
    if (savedJwt !== undefined) process.env.JWT_SECRET = savedJwt;
    else delete process.env.JWT_SECRET;
    if (savedStudent !== undefined) process.env.STUDENT_SESSION_SECRET = savedStudent;
    else delete process.env.STUDENT_SESSION_SECRET;
  }
});
