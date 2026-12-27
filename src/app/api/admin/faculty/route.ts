import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getDirectoryActor } from "@/lib/faculty-authorization";
import {
  isAcademicFacultyRole,
  removeDepartmentJsonFacultyMember,
  upsertDepartmentJsonFacultyMember,
  VALID_EMPLOYMENT_TYPES,
  VALID_STAFF_STATUSES,
  type AcademicFacultyRole,
  type EmploymentTypeOption,
  type StaffStatusOption,
} from "@/lib/directoryRoles";

export const dynamic = "force-dynamic";

function normalizeStringArrayField(value: unknown): string {
  if (Array.isArray(value)) {
    return value
      .map((item) => String(item || "").trim())
      .filter(Boolean)
      .join(", ");
  }
  if (typeof value === "string") {
    return value.trim();
  }
  return "";
}

function sanitizeAvatarUrl(value: unknown): {
  provided: boolean;
  value: string | null;
  error?: string;
} {
  if (value === undefined) {
    return { provided: false, value: null };
  }
  if (value === null) {
    return { provided: true, value: null };
  }
  if (typeof value !== "string") {
    return { provided: true, value: null, error: "Invalid avatarUrl value." };
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return { provided: true, value: null };
  }
  const isLocalFacultyPath = /^\/faculty\/[a-zA-Z0-9._\-\s()%]+\.(jpg|jpeg|png|webp)$/i.test(trimmed);
  let isSafeHttps = false;
  try {
    const parsed = new URL(trimmed);
    isSafeHttps = parsed.protocol === "https:";
  } catch {
    isSafeHttps = false;
  }
  if (!isLocalFacultyPath && !isSafeHttps) {
    return {
      provided: true,
      value: null,
      error: "Faculty photo URL must be a valid HTTPS image URL or /faculty/ path.",
    };
  }
  return { provided: true, value: trimmed };
}

async function generateUniqueEmployeeId(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `EMP${year}-`;
  const latest = await prisma.staff.findFirst({
    where: { employeeId: { startsWith: prefix } },
    orderBy: { employeeId: "desc" },
    select: { employeeId: true },
  });
  const num = latest ? parseInt(latest.employeeId.split("-")[1] || "0", 10) : 0;
  return `${prefix}${String((Number.isFinite(num) ? num : 0) + 1).padStart(3, "0")}`;
}

async function generateUniqueFacultyCode(preferred: string): Promise<string> {
  const base = preferred.trim().toUpperCase() || `FAC-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const collision = await prisma.facultyMember.findUnique({
    where: { facultyCode: base },
    select: { id: true },
  });
  if (!collision) return base;
  return `${base}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
}

async function saveFacultyProfile(req: Request) {
  const actor = await getDirectoryActor(req);
  if (!actor) {
    return NextResponse.json(
      { success: false, error: "Administrative or Webmaster authorization required." },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ success: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const {
    id,
    fullName,
    email,
    designation,
    departmentId,
    phone,
    office,
    bio,
    qualification,
    qualifications,
    specialization,
    researchInterests,
    role,
    status,
    employmentType,
    avatarUrl,
  } = body as Record<string, unknown>;

  const avatarCheck = sanitizeAvatarUrl(avatarUrl);
  if (avatarCheck.error) {
    return NextResponse.json({ success: false, error: avatarCheck.error }, { status: 400 });
  }

  if (
    typeof fullName !== "string" ||
    !fullName.trim() ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof departmentId !== "string" ||
    !departmentId.trim() ||
    (id !== undefined && id !== null && typeof id !== "string")
  ) {
    return NextResponse.json(
      { success: false, error: "Missing required fields (fullName, email, departmentId)." },
      { status: 400 }
    );
  }

  const rawRole = role === undefined || role === null || String(role).trim() === ""
    ? "FACULTY"
    : String(role).trim().toUpperCase();

  if (!isAcademicFacultyRole(rawRole)) {
    return NextResponse.json(
      {
        success: false,
        error: `Role '${rawRole}' belongs in Staff Management, not Faculty Directory. Only FACULTY and HOD are valid here.`,
      },
      { status: 400 }
    );
  }
  const cleanRole: AcademicFacultyRole = rawRole;

  const cleanStatus: StaffStatusOption | undefined =
    typeof status === "string" &&
    (VALID_STAFF_STATUSES as readonly string[]).includes(status.trim().toUpperCase())
      ? (status.trim().toUpperCase() as StaffStatusOption)
      : undefined;

  const cleanEmploymentType: EmploymentTypeOption | undefined =
    typeof employmentType === "string" &&
    (VALID_EMPLOYMENT_TYPES as readonly string[]).includes(employmentType.trim().toUpperCase())
      ? (employmentType.trim().toUpperCase() as EmploymentTypeOption)
      : undefined;

  const cleanId = typeof id === "string" && id.trim() ? id.trim() : undefined;
  const cleanFullName = fullName.trim();
  const cleanEmail = email.trim().toLowerCase();
  const cleanDesignation =
    typeof designation === "string" && designation.trim()
      ? designation.trim()
      : cleanRole === "HOD"
        ? "Professor & HOD"
        : "Assistant Professor";
  const cleanPhone = typeof phone === "string" && phone.trim() ? phone.trim() : null;
  const cleanOffice = typeof office === "string" && office.trim() ? office.trim() : null;
  const cleanBio = typeof bio === "string" && bio.trim() ? bio.trim() : null;
  const cleanQualification =
    normalizeStringArrayField(qualification) ||
    normalizeStringArrayField(qualifications) ||
    "";
  const cleanSpecialization =
    normalizeStringArrayField(specialization) ||
    normalizeStringArrayField(researchInterests) ||
    "";

  const targetDept = await prisma.department.findUnique({
    where: { id: departmentId.trim() },
    select: { id: true, code: true, name: true, slug: true, hodId: true },
  });

  if (!targetDept) {
    return NextResponse.json(
      { success: false, error: "Selected department does not exist." },
      { status: 400 }
    );
  }

  const duplicateEmail = await prisma.staff.findFirst({
    where: {
      email: { equals: cleanEmail, mode: "insensitive" },
      ...(cleanId ? { id: { not: cleanId } } : {}),
    },
    select: { id: true },
  });
  if (duplicateEmail) {
    return NextResponse.json(
      { success: false, error: "This email is already assigned to another staff/faculty account." },
      { status: 409 }
    );
  }

  let existingStaff: {
    id: string;
    email: string;
    employeeId: string;
    role: string;
    primaryDepartmentId: string | null;
    headedDepartment: { id: string; code: string; slug: string | null } | null;
    facultyProfile: { id: string; facultyCode: string; email: string } | null;
  } | null = null;

  if (cleanId) {
    existingStaff = await prisma.staff.findUnique({
      where: { id: cleanId },
      select: {
        id: true,
        email: true,
        employeeId: true,
        role: true,
        primaryDepartmentId: true,
        headedDepartment: { select: { id: true, code: true, slug: true } },
        facultyProfile: { select: { id: true, facultyCode: true, email: true } },
      },
    });
    if (!existingStaff) {
      return NextResponse.json(
        { success: false, error: "Faculty account not found." },
        { status: 404 }
      );
    }
    if (!isAcademicFacultyRole(existingStaff.role)) {
      return NextResponse.json(
        {
          success: false,
          error: "This member belongs to Staff Management and cannot be edited inside Faculty Directory.",
        },
        { status: 400 }
      );
    }
  }

  let initialPassword: string | undefined;
  let passwordHash: string | undefined;
  if (!existingStaff) {
    initialPassword = crypto.randomBytes(12).toString("base64url");
    passwordHash = await bcrypt.hash(initialPassword, 12);
  }

  const saved = await prisma.$transaction(async (tx) => {
    const staffRecord = existingStaff
      ? await tx.staff.update({
          where: { id: existingStaff.id },
          data: {
            fullName: cleanFullName,
            email: cleanEmail,
            designation: cleanDesignation,
            department: targetDept.name,
            primaryDepartmentId: targetDept.id,
            phone: cleanPhone,
            role: cleanRole,
            ...(avatarCheck.provided ? { avatarUrl: avatarCheck.value } : {}),
            ...(cleanStatus ? { status: cleanStatus } : {}),
            ...(cleanEmploymentType ? { employmentType: cleanEmploymentType } : {}),
          },
          select: {
            id: true,
            fullName: true,
            email: true,
            employeeId: true,
            designation: true,
            department: true,
            role: true,
            status: true,
            employmentType: true,
            phone: true,
            avatarUrl: true,
            primaryDepartmentId: true,
          },
        })
      : await tx.staff.create({
          data: {
            fullName: cleanFullName,
            email: cleanEmail,
            employeeId: await generateUniqueEmployeeId(),
            designation: cleanDesignation,
            department: targetDept.name,
            primaryDepartmentId: targetDept.id,
            phone: cleanPhone,
            ...(avatarCheck.provided ? { avatarUrl: avatarCheck.value } : {}),
            passwordHash: passwordHash!,
            role: cleanRole,
            status: cleanStatus || "ACTIVE",
            employmentType: cleanEmploymentType || "PERMANENT",
            mustChangePassword: true,
          },
          select: {
            id: true,
            fullName: true,
            email: true,
            employeeId: true,
            designation: true,
            department: true,
            role: true,
            status: true,
            employmentType: true,
            phone: true,
            avatarUrl: true,
            primaryDepartmentId: true,
          },
        });

    // Clear old HOD link if reassigned away from previously headed department or demoted to FACULTY
    if (
      existingStaff?.headedDepartment &&
      (cleanRole !== "HOD" || existingStaff.headedDepartment.id !== targetDept.id)
    ) {
      await tx.department.update({
        where: { id: existingStaff.headedDepartment.id },
        data: { hodId: null },
      });
    }

    // Sync target department HOD link if empty or already pointing to this member
    if (cleanRole === "HOD" && (!targetDept.hodId || targetDept.hodId === staffRecord.id)) {
      await tx.department.update({
        where: { id: targetDept.id },
        data: { hodId: staffRecord.id },
      });

      const targetProfile = await tx.departmentProfile.findUnique({
        where: { departmentId: targetDept.id },
        select: { id: true },
      });
      if (targetProfile) {
        await tx.departmentProfile.update({
          where: { departmentId: targetDept.id },
          data: {
            hodName: cleanFullName,
            hodEmail: cleanEmail,
            ...(cleanPhone ? { hodPhone: cleanPhone } : {}),
          },
        });
      }
    }

    // Sync relational FacultyMember record (read by /api/faculty, /api/faculty/[id], /api/sync/manifest, Anti-Ragging)
    const searchEmails = [cleanEmail, existingStaff?.email, existingStaff?.facultyProfile?.email].filter(
      (v): v is string => Boolean(v)
    );
    const matchingFacultyMember =
      existingStaff?.facultyProfile
        ? await tx.facultyMember.findUnique({
            where: { id: existingStaff.facultyProfile.id },
          })
        : await tx.facultyMember.findFirst({
            where: {
              OR: [
                { staffId: staffRecord.id },
                ...searchEmails.map((em) => ({ email: { equals: em, mode: "insensitive" as const } })),
              ],
            },
          });

    let facultyMember;
    if (matchingFacultyMember) {
      facultyMember = await tx.facultyMember.update({
        where: { id: matchingFacultyMember.id },
        data: {
          fullName: cleanFullName,
          email: cleanEmail,
          designation: cleanDesignation,
          qualification: cleanQualification,
          specialization: cleanSpecialization,
          phone: cleanPhone,
          office: cleanOffice,
          bio: cleanBio,
          departmentId: targetDept.id,
          staffId: staffRecord.id,
        },
      });
    } else {
      facultyMember = await tx.facultyMember.create({
        data: {
          facultyCode: await generateUniqueFacultyCode(staffRecord.employeeId),
          fullName: cleanFullName,
          email: cleanEmail,
          designation: cleanDesignation,
          qualification: cleanQualification,
          specialization: cleanSpecialization,
          phone: cleanPhone,
          office: cleanOffice,
          bio: cleanBio,
          departmentId: targetDept.id,
          staffId: staffRecord.id,
        },
      });
    }

    // Remove stale JSON entry if moved out of another department
    if (existingStaff?.primaryDepartmentId && existingStaff.primaryDepartmentId !== targetDept.id) {
      const oldProfile = await tx.departmentProfile.findUnique({
        where: { departmentId: existingStaff.primaryDepartmentId },
        select: { facultyMembers: true },
      });
      if (oldProfile && Array.isArray(oldProfile.facultyMembers)) {
        const cleaned = removeDepartmentJsonFacultyMember(oldProfile.facultyMembers, {
          emails: [existingStaff.email, cleanEmail],
          ids: [staffRecord.employeeId, facultyMember.facultyCode],
        });
        if (cleaned) {
          await tx.departmentProfile.update({
            where: { departmentId: existingStaff.primaryDepartmentId },
            data: { facultyMembers: cleaned as object[] },
          });
        }
      }
    }

    // Sync target DepartmentProfile.facultyMembers JSON (read by website /departments/[id] & fallbacks)
    const targetDeptProfile = await tx.departmentProfile.findUnique({
      where: { departmentId: targetDept.id },
      select: { facultyMembers: true },
    });
    if (targetDeptProfile) {
      const updatedJsonList = upsertDepartmentJsonFacultyMember(targetDeptProfile.facultyMembers, {
        id: facultyMember.facultyCode || staffRecord.employeeId,
        fullName: cleanFullName,
        designation: cleanDesignation,
        email: cleanEmail,
        phone: cleanPhone,
        office: cleanOffice,
        qualification: cleanQualification,
        specialization: cleanSpecialization,
        bio: cleanBio,
        previousEmails: existingStaff?.email ? [existingStaff.email] : [],
        previousIds: [staffRecord.employeeId, facultyMember.facultyCode],
      });
      await tx.departmentProfile.update({
        where: { departmentId: targetDept.id },
        data: { facultyMembers: updatedJsonList as object[] },
      });
    }

    return { staffRecord, facultyMember };
  });

  // Invalidate Next.js cached routes so website reflects updates immediately
  try {
    revalidatePath("/departments");
    revalidatePath(`/departments/${targetDept.code.toLowerCase()}`);
    if (targetDept.slug) revalidatePath(`/departments/${targetDept.slug}`);
    if (existingStaff?.headedDepartment) {
      revalidatePath(`/departments/${existingStaff.headedDepartment.code.toLowerCase()}`);
    }
    revalidatePath("/faculty");
    revalidatePath(`/faculty/${saved.staffRecord.employeeId}`);
    revalidatePath(`/faculty/${saved.facultyMember.facultyCode}`);
    revalidatePath("/staff/webmaster/faculty");
    revalidatePath("/anti-ragging");
    revalidatePath("/about");
  } catch {
    // Non-fatal outside request cache lifecycle
  }

  return NextResponse.json(
    {
      success: true,
      faculty: {
        ...saved.staffRecord,
        primaryDepartment: {
          id: targetDept.id,
          code: targetDept.code,
          name: targetDept.name,
          slug: targetDept.slug,
        },
        facultyCode: saved.facultyMember.facultyCode,
        qualification: saved.facultyMember.qualification,
        specialization: saved.facultyMember.specialization,
        office: saved.facultyMember.office || "",
        bio: saved.facultyMember.bio || "",
      },
      ...(initialPassword ? { initialPassword } : {}),
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    }
  );
}

export async function POST(req: Request) {
  try {
    return await saveFacultyProfile(req);
  } catch (error: unknown) {
    console.error("Failed to save faculty:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error while saving faculty profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    return await saveFacultyProfile(req);
  } catch (error: unknown) {
    console.error("Failed to update faculty:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error while updating faculty profile." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const actor = await getDirectoryActor(req);
    if (!actor) {
      return NextResponse.json(
        { success: false, error: "Administrative or Webmaster authorization required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json({ success: false, error: "Faculty ID is required." }, { status: 400 });
    }

    const existing = await prisma.staff.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        employeeId: true,
        role: true,
        primaryDepartmentId: true,
        primaryDepartment: { select: { code: true, slug: true } },
        headedDepartment: { select: { id: true } },
        facultyProfile: { select: { id: true, facultyCode: true } },
      },
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: "Faculty record not found." }, { status: 404 });
    }

    if (!isAcademicFacultyRole(existing.role)) {
      return NextResponse.json(
        { success: false, error: "Use Staff Management to remove non-faculty staff accounts." },
        { status: 400 }
      );
    }

    const ticketCount = await prisma.grievanceTicket.count({ where: { assignedTo: id } });
    if (ticketCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete: member has ${ticketCount} assigned grievance(s). Suspend the profile instead.`,
        },
        { status: 409 }
      );
    }

    await prisma.$transaction(async (tx) => {
      if (existing.headedDepartment) {
        await tx.department.update({
          where: { id: existing.headedDepartment.id },
          data: { hodId: null },
        });
      }

      if (existing.primaryDepartmentId) {
        const prof = await tx.departmentProfile.findUnique({
          where: { departmentId: existing.primaryDepartmentId },
          select: { facultyMembers: true },
        });
        if (prof && Array.isArray(prof.facultyMembers)) {
          const cleaned = removeDepartmentJsonFacultyMember(prof.facultyMembers, {
            emails: [existing.email],
            ids: [existing.employeeId, existing.facultyProfile?.facultyCode || ""].filter(Boolean),
          });
          if (cleaned) {
            await tx.departmentProfile.update({
              where: { departmentId: existing.primaryDepartmentId },
              data: { facultyMembers: cleaned as object[] },
            });
          }
        }
      }

      if (existing.facultyProfile) {
        await tx.facultyMember.delete({ where: { id: existing.facultyProfile.id } }).catch(() => null);
      }

      await tx.staff.delete({ where: { id } });
    });

    try {
      revalidatePath("/departments");
      if (existing.primaryDepartment?.code) {
        revalidatePath(`/departments/${existing.primaryDepartment.code.toLowerCase()}`);
      }
      revalidatePath("/staff/webmaster/faculty");
    } catch {
      // Non-fatal
    }

    return NextResponse.json({ success: true, message: "Faculty profile removed." });
  } catch (error: unknown) {
    console.error("Failed to delete faculty:", error);
    return NextResponse.json({ success: false, error: "Internal server error." }, { status: 500 });
  }
}
