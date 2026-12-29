import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getDirectoryActor } from "@/lib/faculty-authorization";
import {
  ACADEMIC_FACULTY_ROLES,
  getStaffCategoryLabel,
  inferStaffPresetKey,
  isNonFacultyStaffRole,
  VALID_EMPLOYMENT_TYPES,
  VALID_STAFF_STATUSES,
  type EmploymentTypeOption,
  type NonFacultyStaffRole,
  type StaffStatusOption,
} from "@/lib/directoryRoles";

export const dynamic = "force-dynamic";

function generateSecureTempPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "@$!%*#";
  const pick = (set: string) => set[crypto.randomInt(0, set.length)];
  const randomChars = crypto.randomBytes(4).toString("hex").slice(0, 4);
  return `${pick(upper)}${pick(lower)}${pick(digits)}${pick(symbols)}${randomChars}`;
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

export async function GET(req: Request) {
  try {
    const actor = await getDirectoryActor(req);
    if (!actor) {
      return NextResponse.json(
        { success: false, message: "Webmaster or Administrative authorization required." },
        { status: 403 }
      );
    }

    const rows = await prisma.staff.findMany({
      where: {
        role: { notIn: [...ACADEMIC_FACULTY_ROLES] },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        employeeId: true,
        role: true,
        department: true,
        designation: true,
        phone: true,
        hostelScope: true,
        clubScope: true,
        employmentType: true,
        status: true,
        mustChangePassword: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: [{ role: "asc" }, { fullName: "asc" }],
    });

    const staff = rows.map((row) => ({
      ...row,
      categoryKey: inferStaffPresetKey(row),
      categoryLabel: getStaffCategoryLabel(row),
    }));

    return NextResponse.json(
      { success: true, staff },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  } catch (error: unknown) {
    console.error("Webmaster Staff GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load staff directory." },
      { status: 500 }
    );
  }
}

const PRIVILEGED_ADMIN_ROLES = new Set(["ADMIN", "SUPER_ADMIN"]);

function canManageRole(actorRole: string, targetRole: string): boolean {
  const actorUpper = actorRole.toUpperCase();
  const targetUpper = targetRole.toUpperCase();
  if (targetUpper === "SUPER_ADMIN") return actorUpper === "SUPER_ADMIN";
  if (targetUpper === "ADMIN") return PRIVILEGED_ADMIN_ROLES.has(actorUpper);
  return true;
}

export async function POST(req: Request) {
  try {
    const actor = await getDirectoryActor(req);
    if (!actor) {
      return NextResponse.json(
        { success: false, message: "Webmaster or Administrative authorization required." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ success: false, message: "Invalid JSON payload." }, { status: 400 });
    }

    const {
      fullName,
      email,
      role,
      department,
      designation,
      phone,
      hostelScope,
      clubScope,
      employeeId,
      employmentType,
    } = body as Record<string, unknown>;

    if (
      typeof fullName !== "string" ||
      !fullName.trim() ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof department !== "string" ||
      !department.trim() ||
      typeof designation !== "string" ||
      !designation.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Full Name, valid Official Email, Department/Unit, and Designation are required.",
        },
        { status: 400 }
      );
    }

    const cleanRoleRaw = String(role || "STAFF").trim().toUpperCase();
    if (!isNonFacultyStaffRole(cleanRoleRaw)) {
      return NextResponse.json(
        {
          success: false,
          message: `Role '${cleanRoleRaw}' belongs in Faculty Directory. Use Staff Management only for non-teaching / administrative / operations personnel.`,
        },
        { status: 400 }
      );
    }
    const cleanRole: NonFacultyStaffRole = cleanRoleRaw;
    if (!canManageRole(actor.role, cleanRole)) {
      return NextResponse.json(
        { success: false, message: "Insufficient privileges to assign this administrative role." },
        { status: 403 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanEmpId =
      typeof employeeId === "string" && employeeId.trim()
        ? employeeId.trim().toUpperCase()
        : await generateUniqueEmployeeId();

    const collision = await prisma.staff.findFirst({
      where: {
        OR: [
          { email: { equals: cleanEmail, mode: "insensitive" } },
          { employeeId: { equals: cleanEmpId, mode: "insensitive" } },
        ],
      },
      select: { email: true, employeeId: true },
    });

    if (collision) {
      return NextResponse.json(
        {
          success: false,
          message:
            collision.email.toLowerCase() === cleanEmail
              ? "A staff account with this email already exists."
              : `Employee ID '${cleanEmpId}' is already assigned.`,
        },
        { status: 409 }
      );
    }

    const cleanEmploymentType: EmploymentTypeOption =
      typeof employmentType === "string" &&
      (VALID_EMPLOYMENT_TYPES as readonly string[]).includes(employmentType.trim().toUpperCase())
        ? (employmentType.trim().toUpperCase() as EmploymentTypeOption)
        : "PERMANENT";

    const initialPassword = generateSecureTempPassword();
    const passwordHash = await bcrypt.hash(initialPassword, 12);

    const created = await prisma.staff.create({
      data: {
        fullName: fullName.trim(),
        email: cleanEmail,
        employeeId: cleanEmpId,
        role: cleanRole,
        department: department.trim(),
        designation: designation.trim(),
        phone: typeof phone === "string" && phone.trim() ? phone.trim() : null,
        hostelScope: typeof hostelScope === "string" && hostelScope.trim() ? hostelScope.trim() : null,
        clubScope: typeof clubScope === "string" && clubScope.trim() ? clubScope.trim() : null,
        employmentType: cleanEmploymentType,
        passwordHash,
        status: "ACTIVE",
        mustChangePassword: true,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        employeeId: true,
        role: true,
        department: true,
        designation: true,
        phone: true,
        hostelScope: true,
        clubScope: true,
        employmentType: true,
        status: true,
        mustChangePassword: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    try {
      revalidatePath("/staff/webmaster/staff");
    } catch {
      // Non-fatal
    }

    return NextResponse.json(
      {
        success: true,
        message: "Staff member provisioned successfully.",
        staff: {
          ...created,
          categoryKey: inferStaffPresetKey(created),
          categoryLabel: getStaffCategoryLabel(created),
        },
        initialPassword,
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  } catch (error: unknown) {
    console.error("Webmaster Staff POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to provision staff account." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const actor = await getDirectoryActor(req);
    if (!actor) {
      return NextResponse.json(
        { success: false, message: "Webmaster or Administrative authorization required." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ success: false, message: "Invalid JSON payload." }, { status: 400 });
    }

    const {
      id,
      fullName,
      email,
      role,
      department,
      designation,
      phone,
      hostelScope,
      clubScope,
      employmentType,
      status,
    } = body as Record<string, unknown>;

    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json({ success: false, message: "Staff ID is required." }, { status: 400 });
    }

    const target = await prisma.staff.findUnique({
      where: { id: id.trim() },
      select: { id: true, email: true, role: true, status: true },
    });

    if (!target) {
      return NextResponse.json({ success: false, message: "Staff account not found." }, { status: 404 });
    }

    if (!isNonFacultyStaffRole(target.role)) {
      return NextResponse.json(
        { success: false, message: "Academic faculty members must be edited in Faculty Directory." },
        { status: 400 }
      );
    }
    if (!canManageRole(actor.role, target.role)) {
      return NextResponse.json(
        { success: false, message: "Insufficient privileges to modify this administrative account." },
        { status: 403 }
      );
    }

    const isRootAdmin = target.email.toLowerCase() === "admin@gec.ac.in";
    const isSelf = actor.id === target.id || (actor.email && actor.email.toLowerCase() === target.email.toLowerCase());

    const nextStatus: StaffStatusOption | undefined =
      typeof status === "string" &&
      (VALID_STAFF_STATUSES as readonly string[]).includes(status.trim().toUpperCase())
        ? (status.trim().toUpperCase() as StaffStatusOption)
        : undefined;

    if (nextStatus === "SUSPENDED" && (isRootAdmin || isSelf)) {
      return NextResponse.json(
        { success: false, message: "Root admin and your own active account cannot be suspended." },
        { status: 403 }
      );
    }

    let nextRole: NonFacultyStaffRole | undefined;
    if (role !== undefined) {
      const candidate = String(role).trim().toUpperCase();
      if (!isNonFacultyStaffRole(candidate)) {
        return NextResponse.json(
          { success: false, message: `Role '${candidate}' is reserved for Faculty Directory.` },
          { status: 400 }
        );
      }
      if (!canManageRole(actor.role, candidate)) {
        return NextResponse.json(
          { success: false, message: "Insufficient privileges to assign this administrative role." },
          { status: 403 }
        );
      }
      if ((isRootAdmin || isSelf) && candidate !== target.role) {
        return NextResponse.json(
          { success: false, message: "Cannot alter system role on root admin or your own active session." },
          { status: 403 }
        );
      }
      nextRole = candidate;
    }

    let nextEmail: string | undefined;
    if (typeof email === "string" && email.trim()) {
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return NextResponse.json({ success: false, message: "Please provide a valid email address." }, { status: 400 });
      }
      if (isRootAdmin && normalizedEmail !== "admin@gec.ac.in") {
        return NextResponse.json(
          { success: false, message: "Root administrator email cannot be modified." },
          { status: 403 }
        );
      }
      const dup = await prisma.staff.findFirst({
        where: {
          email: { equals: normalizedEmail, mode: "insensitive" },
          id: { not: target.id },
        },
        select: { id: true },
      });
      if (dup) {
        return NextResponse.json(
          { success: false, message: "This email is already assigned to another staff account." },
          { status: 409 }
        );
      }
      nextEmail = normalizedEmail;
    }

    const nextEmploymentType: EmploymentTypeOption | undefined =
      typeof employmentType === "string" &&
      (VALID_EMPLOYMENT_TYPES as readonly string[]).includes(employmentType.trim().toUpperCase())
        ? (employmentType.trim().toUpperCase() as EmploymentTypeOption)
        : undefined;

    const updated = await prisma.staff.update({
      where: { id: target.id },
      data: {
        ...(typeof fullName === "string" && fullName.trim() ? { fullName: fullName.trim() } : {}),
        ...(nextEmail ? { email: nextEmail } : {}),
        ...(nextRole ? { role: nextRole } : {}),
        ...(typeof department === "string" && department.trim() ? { department: department.trim() } : {}),
        ...(typeof designation === "string" && designation.trim() ? { designation: designation.trim() } : {}),
        ...(phone !== undefined ? { phone: typeof phone === "string" && phone.trim() ? phone.trim() : null } : {}),
        ...(hostelScope !== undefined
          ? { hostelScope: typeof hostelScope === "string" && hostelScope.trim() ? hostelScope.trim() : null }
          : {}),
        ...(clubScope !== undefined
          ? { clubScope: typeof clubScope === "string" && clubScope.trim() ? clubScope.trim() : null }
          : {}),
        ...(nextEmploymentType ? { employmentType: nextEmploymentType } : {}),
        ...(nextStatus ? { status: nextStatus } : {}),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        employeeId: true,
        role: true,
        department: true,
        designation: true,
        phone: true,
        hostelScope: true,
        clubScope: true,
        employmentType: true,
        status: true,
        mustChangePassword: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    try {
      revalidatePath("/staff/webmaster/staff");
    } catch {
      // Non-fatal
    }

    return NextResponse.json(
      {
        success: true,
        message: "Staff profile updated successfully.",
        staff: {
          ...updated,
          categoryKey: inferStaffPresetKey(updated),
          categoryLabel: getStaffCategoryLabel(updated),
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  } catch (error: unknown) {
    console.error("Webmaster Staff PATCH error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update staff record." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const actor = await getDirectoryActor(req);
    if (!actor) {
      return NextResponse.json(
        { success: false, message: "Webmaster or Administrative authorization required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json({ success: false, message: "Staff ID is required." }, { status: 400 });
    }

    const target = await prisma.staff.findUnique({
      where: { id },
      select: { id: true, email: true, role: true },
    });

    if (!target) {
      return NextResponse.json({ success: false, message: "Staff record not found." }, { status: 404 });
    }

    if (!isNonFacultyStaffRole(target.role)) {
      return NextResponse.json(
        { success: false, message: "Academic faculty members must be managed in Faculty Directory." },
        { status: 400 }
      );
    }
    if (!canManageRole(actor.role, target.role)) {
      return NextResponse.json(
        { success: false, message: "Insufficient privileges to remove this administrative account." },
        { status: 403 }
      );
    }

    if (target.email.toLowerCase() === "admin@gec.ac.in") {
      return NextResponse.json(
        { success: false, message: "Root administrator account cannot be removed." },
        { status: 403 }
      );
    }

    if (actor.id === target.id || (actor.email && actor.email.toLowerCase() === target.email.toLowerCase())) {
      return NextResponse.json(
        { success: false, message: "You cannot delete your own active account." },
        { status: 403 }
      );
    }

    const assignedTickets = await prisma.grievanceTicket.count({ where: { assignedTo: target.id } });
    if (assignedTickets > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot delete: staff member has ${assignedTickets} assigned grievance ticket(s). Suspend the account instead.`,
        },
        { status: 409 }
      );
    }

    await prisma.staff.delete({ where: { id: target.id } });

    return NextResponse.json({ success: true, message: "Staff account removed successfully." });
  } catch (error: unknown) {
    console.error("Webmaster Staff DELETE error:", error);
    return NextResponse.json({ success: false, message: "Failed to remove staff record." }, { status: 500 });
  }
}
