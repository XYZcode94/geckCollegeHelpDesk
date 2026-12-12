import test from "node:test";
import assert from "node:assert/strict";
import { SignJWT } from "jose";
import {
  extractBearerFromHeader,
  getJwtSecret,
  isMobileBearerRequested,
  verifyAdminJwtToken,
  verifyStaffSession,
  verifyStudentSession,
} from "../src/lib/auth";

test("extractBearerFromHeader parses valid Bearer tokens safely", () => {
  assert.equal(extractBearerFromHeader(null), null);
  assert.equal(extractBearerFromHeader("Basic abc"), null);
  assert.equal(extractBearerFromHeader("Bearer   "), null);
  assert.equal(extractBearerFromHeader("Bearer tok_123"), "tok_123");
  assert.equal(extractBearerFromHeader("bearer tok_xyz"), "tok_xyz");
});

test("isMobileBearerRequested detects opt-in native mobile headers", () => {
  const webReq = new Request("https://example.com/api/auth/login");
  assert.equal(isMobileBearerRequested(webReq), false);

  const androidReq = new Request("https://example.com/api/auth/login", {
    headers: { "x-client-platform": "android" },
  });
  assert.equal(isMobileBearerRequested(androidReq), true);
});

test("verifyStudentSession & verifyStaffSession & verifyAdminJwtToken verify signed HS256 JWTs", async () => {
  process.env.STUDENT_SESSION_SECRET =
    process.env.STUDENT_SESSION_SECRET || "student_test_secret_32_characters_minimum!!";
  process.env.STAFF_SESSION_SECRET =
    process.env.STAFF_SESSION_SECRET || "staff_test_secret_32_characters_minimum!!!!";
  process.env.JWT_SECRET =
    process.env.JWT_SECRET || "jwt_test_secret_32_characters_minimum!!!!!!";

  const studentSecret = new TextEncoder().encode(process.env.STUDENT_SESSION_SECRET);
  const staffSecret = new TextEncoder().encode(process.env.STAFF_SESSION_SECRET);

  const studentToken = await new SignJWT({
    role: "student",
    studentId: "stu_1",
    email: "student@gec.ac.in",
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(studentSecret);

  const verifiedStudent = await verifyStudentSession(studentToken);
  assert.equal(verifiedStudent?.studentId, "stu_1");
  assert.equal(verifiedStudent?.email, "student@gec.ac.in");

  const staffToken = await new SignJWT({
    staffId: "stf_1",
    employeeId: "EMP2026-001",
    email: "hod@gec.ac.in",
    fullName: "Prof. Test",
    role: "HOD",
    mustChangePassword: false,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(staffSecret);

  const verifiedStaff = await verifyStaffSession(staffToken);
  assert.equal(verifiedStaff?.staffId, "stf_1");
  assert.equal(verifiedStaff?.role, "HOD");

  const adminToken = await new SignJWT({
    id: "adm_1",
    employeeId: "EMP-ADMIN-1",
    email: "admin@gec.ac.in",
    fullName: "Admin User",
    role: "SUPER_ADMIN",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(getJwtSecret());

  const verifiedAdmin = await verifyAdminJwtToken(adminToken);
  assert.equal(verifiedAdmin?.role, "SUPER_ADMIN");
  assert.equal(verifiedAdmin?.id, "adm_1");

  // Tampered or malformed JWTs must always fail verification cleanly
  assert.equal(await verifyStudentSession(`${studentToken}tampered`), null);
  assert.equal(await verifyStaffSession(`${staffToken}tampered`), null);
  assert.equal(await verifyAdminJwtToken(`${adminToken}tampered`), null);
  assert.equal(await verifyAdminJwtToken("not.a.jwt"), null);
});
