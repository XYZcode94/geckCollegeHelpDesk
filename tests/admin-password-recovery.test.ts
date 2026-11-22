import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";

import {
  hashAdminResetToken,
  isAdminRecoveryRole,
} from "../src/lib/admin-password-recovery";
import { POST as requestAdminReset } from "../src/app/api/admin/reset-password/route";
import { POST as requestAdminRecovery } from "../src/app/api/admin/forgot-password/route";

test("Admin reset tokens are hashed in a namespace Staff recovery cannot match", () => {
  const token = "a".repeat(64);
  const staffTokenHash = crypto.createHash("sha256").update(token).digest("hex");

  assert.equal(hashAdminResetToken(token), hashAdminResetToken(token));
  assert.notEqual(hashAdminResetToken(token), staffTokenHash);
});

test("only Admin and Super Admin roles are eligible for Admin recovery", () => {
  assert.equal(isAdminRecoveryRole("ADMIN"), true);
  assert.equal(isAdminRecoveryRole("SUPER_ADMIN"), true);
  assert.equal(isAdminRecoveryRole("STAFF"), false);
  assert.equal(isAdminRecoveryRole("WEBMASTER"), false);
});

test("Admin reset rejects malformed tokens and weak passwords before database access", async () => {
  const invalidToken = await requestAdminReset(
    new Request("http://localhost/api/admin/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "not-a-token", password: "ValidPass123!" }),
    })
  );
  assert.equal(invalidToken.status, 400);

  const weakPassword = await requestAdminReset(
    new Request("http://localhost/api/admin/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: "a".repeat(64),
        password: "weak",
      }),
    })
  );
  assert.equal(weakPassword.status, 400);
});

test("Admin recovery validates email input before database access", async () => {
  const response = await requestAdminRecovery(
    new Request("http://localhost/api/admin/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "not-an-email" }),
    })
  );

  assert.equal(response.status, 400);
});
