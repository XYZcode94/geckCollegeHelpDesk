export type AdmissionTypeValue = "REGULAR" | "LATERAL_ENTRY";
export type SemesterCycle = "ODD" | "EVEN";
export type BatchProgressionMode = "CONFIGURED" | "EXCEPTIONAL" | "HOLD";
export type CorrectionStatus = "PENDING" | "APPROVED" | "REJECTED";
export type PromotionOperationType =
  | "BULK_PROMOTION"
  | "CORRECTION_APPROVAL"
  | "MANUAL_OVERRIDE";

export interface ProgressionBatchRule {
  admissionYear: number;
  regularSemester: number;
  lateralSemester: number;
  batchDurationRegular: number;
  batchDurationLateral: number;
  allowRegistration: boolean;
  progressionMode: BatchProgressionMode;
  notes?: string;
}

export interface AcademicProgressionPolicy {
  activeSession: string;
  semesterCycle: SemesterCycle;
  batchRules: ProgressionBatchRule[];
}

export interface ResolvedSignupSemester {
  valid: boolean;
  semester: number;
  academicYear: string;
  mode: BatchProgressionMode | "DEFAULT_FALLBACK";
  message?: string;
}

export interface BulkPromotionCandidate {
  id: string;
  regNo: string;
  rollNo: string;
  fullName: string;
  department: string;
  admissionYear: number;
  admissionType: AdmissionTypeValue;
  currentSemester: number;
  academicYear: string;
  status: string;
}

export const MIN_SEMESTER = 1;
export const MAX_SEMESTER = 8;
export const MIN_ADMISSION_YEAR = 2018;
export const MAX_ADMISSION_YEAR = 2035;

export const DEFAULT_BATCH_RULES: ProgressionBatchRule[] = [
  {
    admissionYear: 2026,
    regularSemester: 1,
    lateralSemester: 3,
    batchDurationRegular: 4,
    batchDurationLateral: 3,
    allowRegistration: true,
    progressionMode: "CONFIGURED",
    notes: "2026-27 Odd Semester entry batch",
  },
  {
    admissionYear: 2025,
    regularSemester: 3,
    lateralSemester: 5,
    batchDurationRegular: 4,
    batchDurationLateral: 3,
    allowRegistration: true,
    progressionMode: "CONFIGURED",
    notes: "Second year B.Tech / LE-2025 third year",
  },
  {
    admissionYear: 2024,
    regularSemester: 5,
    lateralSemester: 7,
    batchDurationRegular: 4,
    batchDurationLateral: 3,
    allowRegistration: true,
    progressionMode: "CONFIGURED",
    notes: "Third year B.Tech / LE-2024 final year",
  },
  {
    admissionYear: 2023,
    regularSemester: 7,
    lateralSemester: 7,
    batchDurationRegular: 4,
    batchDurationLateral: 3,
    allowRegistration: true,
    progressionMode: "CONFIGURED",
    notes: "Final year B.Tech cohort",
  },
];

export const DEFAULT_PROGRESSION_POLICY: AcademicProgressionPolicy = {
  activeSession: "2026-2027",
  semesterCycle: "ODD",
  batchRules: DEFAULT_BATCH_RULES,
};

export function isValidSemester(sem: unknown): sem is number {
  return (
    typeof sem === "number" &&
    Number.isInteger(sem) &&
    sem >= MIN_SEMESTER &&
    sem <= MAX_SEMESTER
  );
}

export function normalizeAdmissionType(value: unknown): AdmissionTypeValue {
  return value === "LATERAL_ENTRY" ? "LATERAL_ENTRY" : "REGULAR";
}

export function formatBatchSpan(
  admissionYear: number,
  admissionType: AdmissionTypeValue,
  rule?: ProgressionBatchRule
): string {
  const duration =
    admissionType === "LATERAL_ENTRY"
      ? rule?.batchDurationLateral ?? 3
      : rule?.batchDurationRegular ?? 4;
  return `${admissionYear}-${admissionYear + duration}`;
}

export function normalizeBatchRules(raw: unknown): ProgressionBatchRule[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_BATCH_RULES.map((r) => ({ ...r }));
  }

  const seen = new Set<number>();
  const normalized: ProgressionBatchRule[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const year = Number.parseInt(String(rec.admissionYear), 10);
    if (
      !Number.isInteger(year) ||
      year < MIN_ADMISSION_YEAR ||
      year > MAX_ADMISSION_YEAR ||
      seen.has(year)
    ) {
      continue;
    }

    const regularSem = Number.parseInt(String(rec.regularSemester ?? 1), 10);
    const lateralSem = Number.parseInt(String(rec.lateralSemester ?? 3), 10);
    const durReg = Number.parseInt(String(rec.batchDurationRegular ?? 4), 10);
    const durLat = Number.parseInt(String(rec.batchDurationLateral ?? 3), 10);
    const modeRaw = String(rec.progressionMode ?? "CONFIGURED").toUpperCase();
    const progressionMode: BatchProgressionMode =
      modeRaw === "EXCEPTIONAL" || modeRaw === "HOLD" ? modeRaw : "CONFIGURED";

    if (!isValidSemester(regularSem) || !isValidSemester(lateralSem)) {
      continue;
    }

    seen.add(year);
    normalized.push({
      admissionYear: year,
      regularSemester: regularSem,
      lateralSemester: lateralSem,
      batchDurationRegular: Number.isInteger(durReg) && durReg >= 3 && durReg <= 6 ? durReg : 4,
      batchDurationLateral: Number.isInteger(durLat) && durLat >= 2 && durLat <= 5 ? durLat : 3,
      allowRegistration: rec.allowRegistration !== false,
      progressionMode,
      notes: typeof rec.notes === "string" && rec.notes.trim() ? rec.notes.trim().slice(0, 200) : undefined,
    });
  }

  if (normalized.length === 0) {
    return DEFAULT_BATCH_RULES.map((r) => ({ ...r }));
  }

  return normalized.sort((a, b) => b.admissionYear - a.admissionYear);
}

export function normalizePolicy(input: {
  activeSession?: unknown;
  semesterCycle?: unknown;
  batchRules?: unknown;
}): AcademicProgressionPolicy {
  const sessionRaw = typeof input.activeSession === "string" ? input.activeSession.trim() : "";
  const activeSession = /^\d{4}-\d{4}$/.test(sessionRaw)
    ? sessionRaw
    : DEFAULT_PROGRESSION_POLICY.activeSession;
  const cycleRaw = typeof input.semesterCycle === "string" ? input.semesterCycle.trim().toUpperCase() : "";
  const semesterCycle: SemesterCycle = cycleRaw === "EVEN" ? "EVEN" : "ODD";
  return {
    activeSession,
    semesterCycle,
    batchRules: normalizeBatchRules(input.batchRules),
  };
}

/**
 * Resolves a student's official signup semester from configured progression policy.
 * Never infers promotions solely from calendar timestamps.
 */
export function resolveSignupSemester(
  policy: AcademicProgressionPolicy,
  admissionYear: number,
  admissionType: AdmissionTypeValue,
  requestedSemester?: number | null,
  requestedAcademicYear?: string | null
): ResolvedSignupSemester {
  if (!Number.isInteger(admissionYear) || admissionYear < MIN_ADMISSION_YEAR || admissionYear > MAX_ADMISSION_YEAR) {
    return {
      valid: false,
      semester: 1,
      academicYear: "",
      mode: "DEFAULT_FALLBACK",
      message: `Admission year must be between ${MIN_ADMISSION_YEAR} and ${MAX_ADMISSION_YEAR}.`,
    };
  }

  const rule = policy.batchRules.find((r) => r.admissionYear === admissionYear);
  const academicYear =
    typeof requestedAcademicYear === "string" && requestedAcademicYear.trim().length > 0
      ? requestedAcademicYear.trim()
      : formatBatchSpan(admissionYear, admissionType, rule);

  if (rule) {
    if (!rule.allowRegistration) {
      return {
        valid: false,
        semester: 1,
        academicYear,
        mode: rule.progressionMode,
        message: `New registration is currently closed for admission batch ${admissionYear}.`,
      };
    }

    const configuredSemester =
      admissionType === "LATERAL_ENTRY" ? rule.lateralSemester : rule.regularSemester;

    if (rule.progressionMode === "EXCEPTIONAL" && isValidSemester(requestedSemester)) {
      return {
        valid: true,
        semester: requestedSemester,
        academicYear,
        mode: "EXCEPTIONAL",
      };
    }

    if (isValidSemester(requestedSemester) && requestedSemester !== configuredSemester) {
      return {
        valid: false,
        semester: configuredSemester,
        academicYear,
        mode: rule.progressionMode,
        message: `Academic progression rule: Batch ${admissionYear} (${admissionType.replace("_", " ")}) registers into Semester ${configuredSemester}.`,
      };
    }

    return {
      valid: true,
      semester: configuredSemester,
      academicYear,
      mode: rule.progressionMode,
    };
  }

  // Fallback for an unconfigured future/legacy admission batch: respect explicit 1..8 if supplied, otherwise entry semester.
  const fallbackSemester = isValidSemester(requestedSemester)
    ? requestedSemester
    : admissionType === "LATERAL_ENTRY"
      ? 3
      : 1;

  return {
    valid: true,
    semester: fallbackSemester,
    academicYear,
    mode: "DEFAULT_FALLBACK",
  };
}

export function validateConfigUpdatePayload(body: unknown): {
  valid: true;
  data: AcademicProgressionPolicy;
} | {
  valid: false;
  message: string;
} {
  if (!body || typeof body !== "object") {
    return { valid: false, message: "Invalid JSON payload." };
  }
  const rec = body as Record<string, unknown>;
  const activeSession = typeof rec.activeSession === "string" ? rec.activeSession.trim() : "";
  if (!/^\d{4}-\d{4}$/.test(activeSession)) {
    return { valid: false, message: "Active academic session must use YYYY-YYYY format (e.g., 2026-2027)." };
  }
  const [startStr, endStr] = activeSession.split("-");
  if (Number(endStr) !== Number(startStr) + 1) {
    return { valid: false, message: "Academic session end year must equal start year + 1 (e.g., 2026-2027)." };
  }
  const cycleRaw = String(rec.semesterCycle || "").trim().toUpperCase();
  if (cycleRaw !== "ODD" && cycleRaw !== "EVEN") {
    return { valid: false, message: "Semester cycle must be ODD or EVEN." };
  }
  if (!Array.isArray(rec.batchRules) || rec.batchRules.length === 0) {
    return { valid: false, message: "At least one admission batch progression rule is required." };
  }

  const seenYears = new Set<number>();
  const validatedRules: ProgressionBatchRule[] = [];
  for (const item of rec.batchRules) {
    if (!item || typeof item !== "object") {
      return { valid: false, message: "Malformed batch rule entry." };
    }
    const r = item as Record<string, unknown>;
    const year = Number(r.admissionYear);
    const regularSemester = Number(r.regularSemester);
    const lateralSemester = Number(r.lateralSemester);
    if (!Number.isInteger(year) || year < MIN_ADMISSION_YEAR || year > MAX_ADMISSION_YEAR) {
      return { valid: false, message: `Invalid admission year "${r.admissionYear}". Must be between ${MIN_ADMISSION_YEAR} and ${MAX_ADMISSION_YEAR}.` };
    }
    if (seenYears.has(year)) {
      return { valid: false, message: `Duplicate rule for admission batch ${year}.` };
    }
    seenYears.add(year);

    if (!isValidSemester(regularSemester) || !isValidSemester(lateralSemester)) {
      return { valid: false, message: `Batch ${year}: semesters must be between 1 and 8.` };
    }

    const modeRaw = String(r.progressionMode || "CONFIGURED").toUpperCase();
    if (!["CONFIGURED", "EXCEPTIONAL", "HOLD"].includes(modeRaw)) {
      return { valid: false, message: `Batch ${year}: progression mode must be CONFIGURED, EXCEPTIONAL, or HOLD.` };
    }

    const batchDurationRegular = Number(r.batchDurationRegular ?? 4);
    const batchDurationLateral = Number(r.batchDurationLateral ?? 3);

    validatedRules.push({
      admissionYear: year,
      regularSemester,
      lateralSemester,
      batchDurationRegular: Number.isInteger(batchDurationRegular) && batchDurationRegular >= 3 && batchDurationRegular <= 6 ? batchDurationRegular : 4,
      batchDurationLateral: Number.isInteger(batchDurationLateral) && batchDurationLateral >= 2 && batchDurationLateral <= 5 ? batchDurationLateral : 3,
      allowRegistration: r.allowRegistration !== false,
      progressionMode: modeRaw as BatchProgressionMode,
      notes: typeof r.notes === "string" && r.notes.trim() ? r.notes.trim().slice(0, 200) : undefined,
    });
  }

  return {
    valid: true,
    data: {
      activeSession,
      semesterCycle: cycleRaw as SemesterCycle,
      batchRules: validatedRules.sort((a, b) => b.admissionYear - a.admissionYear),
    },
  };
}

export interface BulkPromotionParsed {
  dryRun: boolean;
  department: string;
  admissionYear: number | null;
  admissionType: AdmissionTypeValue | null;
  fromSemester: number;
  toSemester: number;
  excludedStudentIds: string[];
  academicSession: string | null;
  reason: string | null;
  idempotencyKey: string | null;
}

export function validateBulkPromotionPayload(body: unknown): {
  valid: true;
  data: BulkPromotionParsed;
} | {
  valid: false;
  message: string;
} {
  if (!body || typeof body !== "object") {
    return { valid: false, message: "Invalid JSON payload." };
  }
  const rec = body as Record<string, unknown>;
  const dryRun = rec.dryRun === true;
  const fromSemester = Number(rec.fromSemester);
  const toSemester = Number(rec.toSemester);

  if (!isValidSemester(fromSemester) || !isValidSemester(toSemester)) {
    return { valid: false, message: "Current semester and target semester must each be between 1 and 8." };
  }
  if (fromSemester === toSemester) {
    return { valid: false, message: "Target semester must differ from the current semester." };
  }

  const departmentRaw = typeof rec.department === "string" ? rec.department.trim() : "";
  const department = departmentRaw.length > 0 ? departmentRaw : "ALL";

  let admissionYear: number | null = null;
  if (rec.admissionYear !== undefined && rec.admissionYear !== null && String(rec.admissionYear).trim() !== "" && String(rec.admissionYear).toUpperCase() !== "ALL") {
    const parsedYear = Number(rec.admissionYear);
    if (!Number.isInteger(parsedYear) || parsedYear < MIN_ADMISSION_YEAR || parsedYear > MAX_ADMISSION_YEAR) {
      return { valid: false, message: "Invalid admission batch year filter." };
    }
    admissionYear = parsedYear;
  }

  let admissionType: AdmissionTypeValue | null = null;
  if (rec.admissionType !== undefined && rec.admissionType !== null && String(rec.admissionType).trim() !== "" && String(rec.admissionType).toUpperCase() !== "ALL") {
    const typeUpper = String(rec.admissionType).trim().toUpperCase();
    if (typeUpper !== "REGULAR" && typeUpper !== "LATERAL_ENTRY") {
      return { valid: false, message: "Admission type filter must be REGULAR, LATERAL_ENTRY, or ALL." };
    }
    admissionType = typeUpper;
  }

  const excludedStudentIds = Array.isArray(rec.excludedStudentIds)
    ? Array.from(new Set(rec.excludedStudentIds.filter((id): id is string => typeof id === "string" && id.trim().length > 0).map((id) => id.trim())))
    : [];

  const academicSession =
    typeof rec.academicSession === "string" && /^\d{4}-\d{4}$/.test(rec.academicSession.trim())
      ? rec.academicSession.trim()
      : null;

  const reason =
    typeof rec.reason === "string" && rec.reason.trim().length > 0
      ? rec.reason.trim().slice(0, 400)
      : null;

  const idempotencyKey =
    typeof rec.idempotencyKey === "string" && rec.idempotencyKey.trim().length >= 8
      ? rec.idempotencyKey.trim().slice(0, 120)
      : null;

  if (!dryRun && !idempotencyKey) {
    return { valid: false, message: "An idempotency key is required to execute bulk promotion safely." };
  }

  return {
    valid: true,
    data: {
      dryRun,
      department,
      admissionYear,
      admissionType,
      fromSemester,
      toSemester,
      excludedStudentIds,
      academicSession,
      reason,
      idempotencyKey,
    },
  };
}

export function partitionEligibleStudents<T extends { id: string }>(
  students: T[],
  excludedIds: string[]
): { eligible: T[]; excluded: T[] } {
  const excludedSet = new Set(excludedIds);
  const eligible: T[] = [];
  const excluded: T[] = [];
  for (const s of students) {
    if (excludedSet.has(s.id)) {
      excluded.push(s);
    } else {
      eligible.push(s);
    }
  }
  return { eligible, excluded };
}

export function validateCorrectionSubmitPayload(
  body: unknown,
  currentSemester: number
): {
  valid: true;
  requestedSemester: number;
  reason: string;
} | {
  valid: false;
  message: string;
} {
  if (!body || typeof body !== "object") {
    return { valid: false, message: "Invalid JSON payload." };
  }
  const rec = body as Record<string, unknown>;
  const requestedSemester = Number(rec.requestedSemester);
  if (!isValidSemester(requestedSemester)) {
    return { valid: false, message: "Requested semester must be between 1 and 8." };
  }
  if (requestedSemester === currentSemester) {
    return {
      valid: false,
      message: `Your account is already assigned to Semester ${currentSemester}.`,
    };
  }
  const reason = typeof rec.reason === "string" ? rec.reason.trim() : "";
  if (reason.length < 10 || reason.length > 1000) {
    return {
      valid: false,
      message: "Please explain the semester mismatch clearly (10 to 1000 characters).",
    };
  }
  return { valid: true, requestedSemester, reason };
}
