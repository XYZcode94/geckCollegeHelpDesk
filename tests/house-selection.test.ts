import test from "node:test";
import assert from "node:assert/strict";
import {
  STUDENT_HOUSES,
  normalizeHouseSelection,
  validateRegistrationInput,
} from "../src/lib/studentRegistration";

test("normalizeHouseSelection accepts all four houses and null/empty", () => {
  assert.deepEqual(STUDENT_HOUSES, ["RED", "BLUE", "GREEN", "YELLOW"]);

  for (const h of STUDENT_HOUSES) {
    assert.deepEqual(normalizeHouseSelection(h), { valid: true, value: h });
    assert.deepEqual(normalizeHouseSelection(h.toLowerCase()), { valid: true, value: h });
    assert.deepEqual(normalizeHouseSelection(`${h} House`), { valid: true, value: h });
  }

  assert.deepEqual(normalizeHouseSelection(undefined), { valid: true, value: null });
  assert.deepEqual(normalizeHouseSelection(null), { valid: true, value: null });
  assert.deepEqual(normalizeHouseSelection(""), { valid: true, value: null });
  assert.deepEqual(normalizeHouseSelection("   "), { valid: true, value: null });
});

test("normalizeHouseSelection rejects invalid house values", () => {
  assert.equal(normalizeHouseSelection("PURPLE").valid, false);
  assert.equal(normalizeHouseSelection("ORANGE").valid, false);
});

test("validateRegistrationInput keeps house optional and validates allowed values", () => {
  const base = {
    fullName: "Test Student",
    regNo: "23105136001",
    rollNo: "23CSE01",
    email: "student@geckishanganj.ac.in",
    gender: "MALE",
    department: "Computer Science & Engineering",
    admissionType: "REGULAR",
    admissionYear: 2023,
    residenceType: "DAY_SCHOLAR",
    password: "StrongPassword@1",
    otp: "123456",
  };

  const withoutHouse = validateRegistrationInput(base);
  assert.equal(withoutHouse.valid, true);
  assert.equal(withoutHouse.data?.house, null);

  const withHouse = validateRegistrationInput({ ...base, house: "BLUE" });
  assert.equal(withHouse.valid, true);
  assert.equal(withHouse.data?.house, "BLUE");

  const withInvalid = validateRegistrationInput({ ...base, house: "BLACK" });
  assert.equal(withInvalid.valid, false);
  assert.ok(withInvalid.fieldErrors.house);
});
