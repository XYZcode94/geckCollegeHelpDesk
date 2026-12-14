import test from "node:test";
import assert from "node:assert/strict";
import {
  ACADEMIC_FACULTY_ROLES,
  getStaffCategoryLabel,
  inferStaffPresetKey,
  isAcademicFacultyRole,
  isNonFacultyStaffRole,
  removeDepartmentJsonFacultyMember,
  STAFF_CATEGORY_PRESETS,
  upsertDepartmentJsonFacultyMember,
} from "../src/lib/directoryRoles";

test("faculty directory strictly permits FACULTY and HOD roles only", () => {
  assert.deepEqual([...ACADEMIC_FACULTY_ROLES], ["FACULTY", "HOD"]);
  assert.equal(isAcademicFacultyRole("FACULTY"), true);
  assert.equal(isAcademicFacultyRole("hod"), true);

  for (const nonFaculty of [
    "GUARD",
    "CLERK",
    "WARDEN",
    "HOSTEL_INCHARGE",
    "MESS_INCHARGE",
    "LAB_ASSISTANT",
    "REGISTRAR",
    "ACCOUNTANT",
    "LIBRARIAN",
    "WEBMASTER",
    "ADMIN",
    "STAFF",
    "OTHER",
  ]) {
    assert.equal(isAcademicFacultyRole(nonFaculty), false);
    assert.equal(isNonFacultyStaffRole(nonFaculty), true);
  }

  assert.equal(isNonFacultyStaffRole("FACULTY"), false);
  assert.equal(isNonFacultyStaffRole("HOD"), false);
});

test("staff presets map Admission Staff, App Maintainer, Web Maintainer, and Guard cleanly", () => {
  const keys = new Set(STAFF_CATEGORY_PRESETS.map((p) => p.key));
  assert.ok(keys.has("ADMISSION_STAFF"));
  assert.ok(keys.has("GUARD"));
  assert.ok(keys.has("WEB_MAINTAINER"));
  assert.ok(keys.has("APP_MAINTAINER"));
  assert.ok(keys.has("ADMINISTRATIVE_STAFF"));

  assert.equal(
    inferStaffPresetKey({ role: "CLERK", department: "Admission Cell", designation: "Admission Staff" }),
    "ADMISSION_STAFF"
  );
  assert.equal(
    getStaffCategoryLabel({ role: "CLERK", department: "Admission Cell", designation: "Admission Staff" }),
    "Admission Staff"
  );
  assert.equal(
    inferStaffPresetKey({ role: "STAFF", department: "App & Mobile Operations", designation: "App Maintainer" }),
    "APP_MAINTAINER"
  );
  assert.equal(
    inferStaffPresetKey({ role: "WEBMASTER", department: "Web Development & Digital Operations", designation: "Webmaster & Portal Manager" }),
    "WEB_MAINTAINER"
  );
  assert.equal(
    inferStaffPresetKey({ role: "GUARD", department: "Campus Security", designation: "Campus Guard" }),
    "GUARD"
  );
});

test("upsertDepartmentJsonFacultyMember updates matching email/id cleanly and avoids duplicates", () => {
  const initial = [
    {
      id: "FAC-CSE-01",
      name: "Prof. A. Kumar",
      role: "Assistant Professor",
      email: "a.kumar@geck.ac.in",
      qualification: "M.Tech",
      specialization: "Networks",
    },
  ];

  const updated = upsertDepartmentJsonFacultyMember(initial, {
    id: "FAC-CSE-01",
    fullName: "Dr. A. Kumar",
    designation: "Associate Professor",
    email: "a.kumar.updated@geck.ac.in",
    phone: "+91 9876543210",
    office: "CSE Block Room 101",
    qualification: "Ph.D.",
    specialization: "Distributed Systems",
    bio: "Updated bio",
    previousEmails: ["a.kumar@geck.ac.in"],
  });

  assert.equal(updated.length, 1);
  assert.equal(updated[0].name, "Dr. A. Kumar");
  assert.equal(updated[0].role, "Associate Professor");
  assert.equal(updated[0].email, "a.kumar.updated@geck.ac.in");
  assert.equal(updated[0].office, "CSE Block Room 101");

  const removed = removeDepartmentJsonFacultyMember(updated, {
    emails: ["a.kumar.updated@geck.ac.in"],
  });
  assert.equal(removed?.length, 0);
});
