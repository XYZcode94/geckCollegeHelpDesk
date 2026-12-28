import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateDuplicateConflict,
  generateApplicationRef,
  validateRegistrationInput,
} from "../src/lib/studentRegistration";

const VALID_BASE = {
  fullName: "Aarav Kumar",
  regNo: "23105116001",
  rollNo: "23-CSE-01",
  gender: "MALE",
  department: "Computer Science & Engineering",
  branch: "Computer Science & Engineering",
  admissionType: "REGULAR",
  admissionYear: 2023,
  currentSemester: 5,
  residenceType: "HOSTELLER",
  hostelName: "Boys Hostel 1",
  roomNumber: "104",
  email: "aarav.kumar@example.com",
  phone: "9876543210",
  emergencyContact: "9123456789",
  password: "StrongPassword@123",
  otp: "123456",
  profileImage: "https://res.cloudinary.com/demo/image/upload/v1/student.webp",
  documents: [
    {
      label: "Allotment Letter",
      url: "https://res.cloudinary.com/demo/raw/upload/v1/allotment.pdf",
      fileType: "application/pdf",
    },
  ],
};

test("validateRegistrationInput accepts valid complete application with photo and docs", () => {
  const result = validateRegistrationInput(VALID_BASE);
  assert.equal(result.valid, true);
  assert.deepEqual(result.fieldErrors, {});
  assert.equal(result.data?.regNo, "23105116001");
  assert.equal(result.data?.email, "aarav.kumar@example.com");
  assert.equal(result.data?.documents.length, 1);
});

test("validateRegistrationInput routes invalid regNo and missing rollNo to Step 1", () => {
  const result = validateRegistrationInput({
    ...VALID_BASE,
    regNo: "ABC12",
    rollNo: "",
  });
  assert.equal(result.valid, false);
  assert.equal(result.firstErrorStep, 1);
  assert.ok(result.fieldErrors.regNo);
  assert.ok(result.fieldErrors.rollNo);
});

test("validateRegistrationInput routes invalid email, phone, and hostel mismatch to Step 2", () => {
  const result = validateRegistrationInput({
    ...VALID_BASE,
    email: "not-an-email",
    phone: "123",
    hostelName: "Girls Hostel 1",
  });
  assert.equal(result.valid, false);
  assert.equal(result.firstErrorStep, 2);
  assert.ok(result.fieldErrors.email);
  assert.ok(result.fieldErrors.phone);
  assert.ok(result.fieldErrors.hostelName);
});

test("validateRegistrationInput routes weak password to Step 3 and missing OTP to Step 4", () => {
  const weakPw = validateRegistrationInput({ ...VALID_BASE, password: "123" });
  assert.equal(weakPw.valid, false);
  assert.equal(weakPw.firstErrorStep, 3);
  assert.equal(weakPw.firstErrorField, "password");

  const noOtp = validateRegistrationInput({ ...VALID_BASE, otp: "" });
  assert.equal(noOtp.valid, false);
  assert.equal(noOtp.firstErrorStep, 4);
  assert.equal(noOtp.firstErrorField, "otp");
});

test("validateRegistrationInput rejects unsafe photo and document URLs", () => {
  const result = validateRegistrationInput({
    ...VALID_BASE,
    profileImage: "javascript:alert(1)",
    documents: [{ label: "Bad Doc", url: "javascript:void(0)" }],
  });
  assert.equal(result.valid, false);
  assert.equal(result.firstErrorStep, 1);
  assert.ok(result.fieldErrors.profileImage);
  assert.ok(result.fieldErrors.documents);
});

test("evaluateDuplicateConflict catches duplicate Student regNo, rollNo, email and warns on shared phone", () => {
  const res = evaluateDuplicateConflict({
    input: {
      regNo: "23105116001",
      rollNo: "23-CSE-01",
      email: "aarav@example.com",
      phone: "9876543210",
    },
    existingStudent: {
      regNo: "23105116001",
      rollNo: "23-CSE-99",
      email: "other@example.com",
      phone: "9876543210",
    },
  });
  assert.equal(res.conflict, true);
  assert.equal(res.code, "DUPLICATE_ACCOUNT");
  assert.equal(res.firstErrorStep, 1);
  assert.ok(res.fieldErrors.regNo);
  assert.equal(res.fieldErrors.phone, undefined);
  assert.ok((res.warnings?.length ?? 0) > 0);
});

test("evaluateDuplicateConflict blocks re-registration for REJECTED blocked application", () => {
  const res = evaluateDuplicateConflict({
    input: {
      regNo: "23105116002",
      rollNo: "23-CSE-02",
      email: "blocked@example.com",
      phone: null,
    },
    existingApplication: {
      applicationRef: "APP-2026-ABCDEF",
      regNo: "99999999999",
      rollNo: "23-CSE-02",
      email: "blocked@example.com",
      status: "REJECTED",
      reRegistrationBlocked: true,
    },
  });
  assert.equal(res.conflict, true);
  assert.equal(res.code, "REJECTED_BLOCKED");
  assert.ok(res.fieldErrors.rollNo?.includes("APP-2026-ABCDEF"));
  assert.ok(res.fieldErrors.email?.includes("cleared by the Webmaster"));
});

test("generateApplicationRef creates readable uppercase reference", () => {
  const ref = generateApplicationRef(2026);
  assert.match(ref, /^APP-2026-[A-F0-9]{6}$/);
});
