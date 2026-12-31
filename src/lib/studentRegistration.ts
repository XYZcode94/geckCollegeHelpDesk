import crypto from "crypto";

export type RegistrationStep = 1 | 2 | 3 | 4;

export const STUDENT_HOUSES = ["RED", "BLUE", "GREEN", "YELLOW"] as const;
export type StudentHouse = (typeof STUDENT_HOUSES)[number];

export function normalizeHouseSelection(
  value: unknown
): { valid: boolean; value: StudentHouse | null } {
  if (value === undefined || value === null || value === "") {
    return { valid: true, value: null };
  }
  const normalized = String(value).trim().toUpperCase().replace(/\s+HOUSE$/, "");
  if (!normalized) return { valid: true, value: null };
  if ((STUDENT_HOUSES as readonly string[]).includes(normalized)) {
    return { valid: true, value: normalized as StudentHouse };
  }
  return { valid: false, value: null };
}

export interface RegistrationDocument {
  label: string;
  url: string;
  fileType?: string;
  uploadedAt?: string;
}

export interface NormalizedRegistrationInput {
  fullName: string;
  regNo: string;
  rollNo: string;
  email: string;
  phone: string | null;
  gender: "MALE" | "FEMALE";
  department: string;
  branch: string;
  admissionType: "REGULAR" | "LATERAL_ENTRY";
  admissionYear: number;
  currentSemester: number | null;
  academicYear: string | null;
  residenceType: "DAY_SCHOLAR" | "HOSTELLER";
  hostelName: string | null;
  roomNumber: string | null;
  house: StudentHouse | null;
  currentAddress: string | null;
  permanentAddress: string | null;
  guardianName: string | null;
  guardianPhone: string | null;
  bloodGroup: string | null;
  medicalIssues: string | null;
  emergencyContact: string | null;
  profileImage: string | null;
  documents: RegistrationDocument[];
  password: string;
  otp: string;
}

export interface RegistrationValidationResult {
  valid: boolean;
  data?: NormalizedRegistrationInput;
  fieldErrors: Record<string, string>;
  firstErrorField?: string;
  firstErrorStep?: RegistrationStep;
  message?: string;
}

export const REGISTRATION_PATTERNS = {
  name: /^[a-zA-Z\s.]{2,60}$/,
  regNo: /^\d{8,16}$/,
  rollNo: /^[a-zA-Z0-9\-\/]{4,15}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^\+?[0-9]{10,13}$/,
};

/**
 * Canonical mapping of every registration field to its UI step/tab.
 * Used by BOTH Website and Android to auto-jump and focus the exact step on error.
 */
export const FIELD_STEP_MAP: Record<string, RegistrationStep> = {
  profileImage: 1,
  fullName: 1,
  regNo: 1,
  rollNo: 1,
  gender: 1,
  department: 1,
  branch: 1,
  admissionType: 1,
  admissionYear: 1,
  currentSemester: 1,
  academicYear: 1,
  house: 1,
  documents: 1,

  email: 2,
  phone: 2,
  residenceType: 2,
  hostelName: 2,
  roomNumber: 2,
  emergencyContact: 2,
  guardianName: 2,
  guardianPhone: 2,
  currentAddress: 2,
  permanentAddress: 2,
  bloodGroup: 2,
  medicalIssues: 2,

  password: 3,
  confirmPassword: 3,

  otp: 4,
  phoneOtp: 4,
};

function cleanOptional(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  const s = String(value).trim();
  return s.length > 0 ? s : null;
}

export function isSafeAssetUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function generateApplicationRef(year = new Date().getFullYear()): string {
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `APP-${year}-${suffix}`;
}

export function getFirstErrorTarget(fieldErrors: Record<string, string>): {
  field?: string;
  step?: RegistrationStep;
  message?: string;
} {
  const keys = Object.keys(fieldErrors);
  if (keys.length === 0) return {};
  // Prefer the lowest step number so the user fixes errors in logical top-to-bottom order
  keys.sort((a, b) => (FIELD_STEP_MAP[a] ?? 99) - (FIELD_STEP_MAP[b] ?? 99));
  const field = keys[0];
  return {
    field,
    step: FIELD_STEP_MAP[field] ?? 1,
    message: fieldErrors[field],
  };
}

/**
 * Shared validation & normalization for student registration across Website, Android, and APIs.
 * Does NOT require DB access; returns structured fieldErrors + firstErrorStep for instant UI routing.
 */
export function validateRegistrationInput(
  raw: Record<string, unknown>,
  options: { requireOtp?: boolean; requireEmergencyContact?: boolean; requirePassword?: boolean } = {}
): RegistrationValidationResult {
  const {
    requireOtp = true,
    requireEmergencyContact = false,
    requirePassword = true,
  } = options;

  const fieldErrors: Record<string, string> = {};

  const fullName = String(raw.fullName ?? "").trim();
  const regNo = String(raw.regNo ?? "").trim().toUpperCase();
  const rollNo = String(raw.rollNo ?? "").trim().toUpperCase();
  const email = String(raw.email ?? "").trim().toLowerCase();
  const phone = cleanOptional(raw.phone);
  const genderRaw = String(raw.gender ?? "").trim().toUpperCase();
  const department = String(raw.department ?? "").trim();
  const branch = cleanOptional(raw.branch) || department;
  const admissionTypeRaw = String(raw.admissionType ?? "REGULAR").trim().toUpperCase();
  const parsedAdmissionYear = Number.parseInt(String(raw.admissionYear ?? new Date().getFullYear()), 10);
  const admissionYear = Number.isNaN(parsedAdmissionYear)
    ? new Date().getFullYear()
    : parsedAdmissionYear;
  const rawSem = cleanOptional(raw.currentSemester);
  const currentSemester = rawSem ? Number.parseInt(rawSem, 10) : null;
  const academicYear = cleanOptional(raw.academicYear);
  const residenceTypeRaw = String(raw.residenceType ?? "DAY_SCHOLAR").trim().toUpperCase();
  const hostelName = cleanOptional(raw.hostelName);
  const roomNumber = cleanOptional(raw.roomNumber);
  const houseCheck = normalizeHouseSelection(raw.house);
  const currentAddress = cleanOptional(raw.currentAddress);
  const permanentAddress = cleanOptional(raw.permanentAddress);
  const guardianName = cleanOptional(raw.guardianName);
  const guardianPhone = cleanOptional(raw.guardianPhone);
  const bloodGroup = cleanOptional(raw.bloodGroup);
  const medicalIssues = cleanOptional(raw.medicalIssues);
  const emergencyContact = cleanOptional(raw.emergencyContact);
  const profileImage = cleanOptional(raw.profileImage);
  const password = String(raw.password ?? "");
  const otp = String(raw.otp ?? "").trim();

  // Step 1 — Academic / Personal
  if (!fullName) {
    fieldErrors.fullName = "Full name is required.";
  } else if (!REGISTRATION_PATTERNS.name.test(fullName)) {
    fieldErrors.fullName = "Full name must be 2–60 characters (letters, spaces, and periods only).";
  }

  if (!regNo) {
    fieldErrors.regNo = "Registration Number is required.";
  } else if (!REGISTRATION_PATTERNS.regNo.test(regNo)) {
    fieldErrors.regNo = "Registration Number must contain 8 to 16 digits.";
  }

  if (!rollNo) {
    fieldErrors.rollNo = "Roll Number is required.";
  } else if (!REGISTRATION_PATTERNS.rollNo.test(rollNo)) {
    fieldErrors.rollNo = "Roll Number must be 4–15 characters (letters, numbers, hyphens, or slashes).";
  }

  if (genderRaw !== "MALE" && genderRaw !== "FEMALE") {
    fieldErrors.gender = "Please select Gender (Male or Female).";
  }

  if (!department) {
    fieldErrors.department = "Please select your Department.";
  }

  if (admissionYear < 2018 || admissionYear > new Date().getFullYear() + 1) {
    fieldErrors.admissionYear = "Please select a valid Admission Year.";
  }

  if (currentSemester !== null && (!Number.isInteger(currentSemester) || currentSemester < 1 || currentSemester > 8)) {
    fieldErrors.currentSemester = "Semester must be between 1 and 8.";
  }

  if (profileImage && !isSafeAssetUrl(profileImage)) {
    fieldErrors.profileImage = "Invalid profile photo URL.";
  }

  if (!houseCheck.valid) {
    fieldErrors.house = "Please select Red, Blue, Green, or Yellow House — or leave it unselected.";
  }

  const rawDocs = Array.isArray(raw.documents) ? raw.documents : [];
  const documents: RegistrationDocument[] = [];
  for (const doc of rawDocs) {
    if (!doc || typeof doc !== "object") {
      fieldErrors.documents = "One or more uploaded documents are invalid.";
      break;
    }
    const d = doc as Record<string, unknown>;
    const label = String(d.label ?? "").trim();
    const url = String(d.url ?? "").trim();
    if (!label || !isSafeAssetUrl(url)) {
      fieldErrors.documents = "Uploaded documents must have a valid label and HTTPS URL.";
      break;
    }
    documents.push({
      label: label.slice(0, 80),
      url,
      fileType: cleanOptional(d.fileType) ?? undefined,
      uploadedAt: cleanOptional(d.uploadedAt) ?? new Date().toISOString(),
    });
  }

  // Step 2 — Contact & Residence
  if (!email) {
    fieldErrors.email = "Email address is required.";
  } else if (!REGISTRATION_PATTERNS.email.test(email)) {
    fieldErrors.email = "Please enter a valid email address.";
  }

  if (phone && !REGISTRATION_PATTERNS.phone.test(phone)) {
    fieldErrors.phone = "Mobile number must be 10–13 digits (optional + prefix).";
  }

  if (guardianPhone && !REGISTRATION_PATTERNS.phone.test(guardianPhone)) {
    fieldErrors.guardianPhone = "Guardian phone must be 10–13 digits (optional + prefix).";
  }

  if (requireEmergencyContact && !emergencyContact) {
    fieldErrors.emergencyContact = "Emergency contact number is required.";
  } else if (emergencyContact && !REGISTRATION_PATTERNS.phone.test(emergencyContact)) {
    fieldErrors.emergencyContact = "Emergency contact must be 10–13 digits (optional + prefix).";
  }

  const finalResidenceType: "DAY_SCHOLAR" | "HOSTELLER" =
    residenceTypeRaw === "HOSTELLER" ? "HOSTELLER" : "DAY_SCHOLAR";

  if (finalResidenceType === "HOSTELLER") {
    if (!hostelName) {
      fieldErrors.hostelName = `Please select your allotted ${
        genderRaw === "FEMALE" ? "Girls" : "Boys"
      } hostel.`;
    } else if (genderRaw === "MALE" && hostelName.toLowerCase().includes("girl")) {
      fieldErrors.hostelName = "Male students cannot be registered to a Girls Hostel.";
    } else if (genderRaw === "FEMALE" && hostelName.toLowerCase().includes("boy")) {
      fieldErrors.hostelName = "Female students cannot be registered to a Boys Hostel.";
    }
  }

  // Step 3 — Security
  if (requirePassword) {
    if (!password) {
      fieldErrors.password = "Password is required.";
    } else if (password.length < 8) {
      fieldErrors.password = "Password must contain at least 8 characters.";
    }
  }

  // Step 4 — OTP
  if (requireOtp && !otp) {
    fieldErrors.otp = "Please enter the email verification OTP.";
  }

  const first = getFirstErrorTarget(fieldErrors);
  if (first.field) {
    return {
      valid: false,
      fieldErrors,
      firstErrorField: first.field,
      firstErrorStep: first.step,
      message: first.message,
    };
  }

  const finalAdmissionType: "REGULAR" | "LATERAL_ENTRY" =
    admissionTypeRaw === "LATERAL_ENTRY" ? "LATERAL_ENTRY" : "REGULAR";

  return {
    valid: true,
    fieldErrors: {},
    data: {
      fullName,
      regNo,
      rollNo,
      email,
      phone,
      gender: genderRaw as "MALE" | "FEMALE",
      department,
      branch,
      admissionType: finalAdmissionType,
      admissionYear,
      currentSemester,
      academicYear,
      residenceType: finalResidenceType,
      hostelName: finalResidenceType === "HOSTELLER" ? hostelName : null,
      roomNumber: finalResidenceType === "HOSTELLER" ? roomNumber : null,
      house: houseCheck.value,
      currentAddress,
      permanentAddress,
      guardianName,
      guardianPhone,
      bloodGroup,
      medicalIssues,
      emergencyContact,
      profileImage,
      documents,
      password,
      otp,
    },
  };
}

/**
 * Checks whether a new registration conflicts with an existing Student account
 * OR a PendingApplication (including rejected applications with reRegistrationBlocked=true).
 */
export function evaluateDuplicateConflict(params: {
  input: { regNo: string; rollNo: string; email: string; phone: string | null };
  existingStudent?: { regNo: string; rollNo: string; email: string; phone?: string | null } | null;
  existingApplication?: {
    applicationRef: string;
    regNo: string;
    rollNo: string;
    email: string;
    phone?: string | null;
    status: string;
    reRegistrationBlocked: boolean;
  } | null;
}): {
  conflict: boolean;
  fieldErrors: Record<string, string>;
  warnings?: string[];
  firstErrorField?: string;
  firstErrorStep?: RegistrationStep;
  message?: string;
  code?: "DUPLICATE_ACCOUNT" | "DUPLICATE_PENDING" | "REJECTED_BLOCKED";
} {
  const { input, existingStudent, existingApplication } = params;
  const fieldErrors: Record<string, string> = {};
  const warnings: string[] = [];

  if (existingStudent) {
    if (existingStudent.regNo === input.regNo) {
      fieldErrors.regNo = "A student account already exists with this Registration Number.";
    }
    if (existingStudent.rollNo === input.rollNo) {
      fieldErrors.rollNo = "A student account already exists with this Roll Number.";
    }
    if (existingStudent.email.toLowerCase() === input.email) {
      fieldErrors.email = "A student account already exists with this Email Address.";
    }
    if (input.phone && existingStudent.phone && existingStudent.phone === input.phone) {
      // Non-blocking warning: legitimate siblings/families may share a mobile number.
      warnings.push("This mobile number is already linked to another student record (allowed if shared by family).");
    }
    if (Object.keys(fieldErrors).length > 0) {
      const first = getFirstErrorTarget(fieldErrors);
      return {
        conflict: true,
        code: "DUPLICATE_ACCOUNT",
        fieldErrors,
        warnings,
        firstErrorField: first.field,
        firstErrorStep: first.step,
        message: first.message || "A student account already exists with these details.",
      };
    }
  }

  if (existingApplication) {
    const isRejectedBlocked =
      existingApplication.status === "REJECTED" && existingApplication.reRegistrationBlocked;

    const suffix = isRejectedBlocked
      ? ` This application (${existingApplication.applicationRef}) was rejected and cannot re-register until cleared by the Webmaster.`
      : ` An active application (${existingApplication.applicationRef}, status: ${existingApplication.status}) already exists.`;

    if (existingApplication.regNo === input.regNo) {
      fieldErrors.regNo = `Registration Number already used.${suffix}`;
    }
    if (existingApplication.rollNo === input.rollNo) {
      fieldErrors.rollNo = `Roll Number already used.${suffix}`;
    }
    if (existingApplication.email.toLowerCase() === input.email) {
      fieldErrors.email = `Email Address already used.${suffix}`;
    }
    if (input.phone && existingApplication.phone && existingApplication.phone === input.phone) {
      warnings.push("This mobile number is also listed on another registration application (allowed if shared by family).");
    }

    if (Object.keys(fieldErrors).length > 0) {
      const first = getFirstErrorTarget(fieldErrors);
      return {
        conflict: true,
        code: isRejectedBlocked ? "REJECTED_BLOCKED" : "DUPLICATE_PENDING",
        fieldErrors,
        warnings,
        firstErrorField: first.field,
        firstErrorStep: first.step,
        message: first.message || `An application already exists (${existingApplication.applicationRef}).`,
      };
    }
  }

  return { conflict: false, fieldErrors: {}, warnings };
}
