import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { jwtVerify } from "jose";
import nodemailer from "nodemailer";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "college_super_secure_jwt_secret_key_2026"
);

// Comprehensive institutional hierarchy map
const STAFF_HIERARCHY_MAP: Record<
  string,
  {
    allowedDepartments: string[];
    allowedDesignations: string[];
  }
> = {
  SUPER_ADMIN: {
    allowedDepartments: ["System Administration", "Executive Office", "Office of the Principal"],
    allowedDesignations: ["Super Administrator", "Principal", "Director"],
  },
  ADMIN: {
    allowedDepartments: ["System Administration", "Executive Office"],
    allowedDesignations: ["System Administrator", "IT Director"],
  },
  DEAN: {
    allowedDepartments: [
      "Academic Affairs",
      "Student Welfare",
      "Research & Development",
      "Executive Office",
    ],
    allowedDesignations: ["Dean of Academic Affairs", "Dean of Student Welfare", "Dean of R&D", "Associate Dean"],
  },
  HOD: {
    allowedDepartments: [
      "Computer Science & Engineering",
      "CSE (AI & ML)",
      "Civil Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Applied Sciences & Humanities",
    ],
    allowedDesignations: ["Professor & HOD", "Associate Professor & HOD"],
  },
  FACULTY: {
    allowedDepartments: [
      "Computer Science & Engineering",
      "CSE (AI & ML)",
      "Civil Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Applied Sciences & Humanities",
    ],
    allowedDesignations: [
      "Assistant Professor",
      "Associate Professor",
      "Professor",
      "Adjunct Faculty",
      "Lecturer",
    ],
  },
  WEBMASTER: {
    allowedDepartments: [
      "Web Development & Digital Operations",
      "Media & Public Relations Cell",
      "IT Infrastructure Cell",
    ],
    allowedDesignations: [
      "Webmaster & Portal Manager",
      "Content Management Lead",
      "Digital Media Coordinator",
    ],
  },
  LAB_ASSISTANT: {
    allowedDepartments: [
      "Computer Science & Engineering",
      "Civil Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Physics & Chemistry Labs",
    ],
    allowedDesignations: ["Senior Lab Technician", "Lab Assistant", "Technical Instructor"],
  },
  CLERK: {
    allowedDepartments: [
      "Academic Section",
      "Examination Cell",
      "Student Welfare Section",
      "Establishment Branch",
      "Dispatch & Records",
    ],
    allowedDesignations: ["Senior Clerk", "Junior Clerk", "Office Assistant", "Data Entry Operator"],
  },
  REGISTRAR: {
    allowedDepartments: ["Office of the Registrar", "Administration"],
    allowedDesignations: ["Registrar", "Deputy Registrar", "Assistant Registrar"],
  },
  ACCOUNTANT: {
    allowedDepartments: ["Accounts & Audit", "Finance Branch", "Billing & Cashier Cell"],
    allowedDesignations: ["Chief Accountant", "Accountant", "Cashier", "Auditor"],
  },
  WARDEN: {
    allowedDepartments: [
      "Hostel Administration",
      "Chief Warden Office",
      "Girls Hostel Campus",
      "Boys Hostel Campus",
    ],
    allowedDesignations: ["Chief Warden", "Hostel Warden", "Assistant Warden", "Hostel Supervisor"],
  },
  LIBRARIAN: {
    allowedDepartments: ["Central Library", "Digital Resource Center"],
    allowedDesignations: ["Head Librarian", "Assistant Librarian", "Library Attendant"],
  },
  GUARD: {
    allowedDepartments: ["Campus Security", "Main Gate & Checkposts"],
    allowedDesignations: ["Chief Security Officer", "Security Supervisor", "Campus Guard"],
  },
};

async function verifyAdminAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const role = String(payload.role || "").toUpperCase();
    if (role === "ADMIN" || role === "SUPER_ADMIN") {
      return payload;
    }
    return null;
  } catch {
    return null;
  }
}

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
  const currentYear = new Date().getFullYear();
  const prefix = `EMP${currentYear}-`;

  const latestStaff = await prisma.staff.findFirst({
    where: {
      employeeId: {
        startsWith: prefix,
      },
    },
    orderBy: {
      employeeId: "desc",
    },
    select: {
      employeeId: true,
    },
  });

  if (!latestStaff) {
    return `${prefix}001`;
  }

  const parts = latestStaff.employeeId.split("-");
  const lastNumber = parseInt(parts[1], 10);
  const nextNumber = isNaN(lastNumber) ? 1 : lastNumber + 1;

  return `${prefix}${String(nextNumber).padStart(3, "0")}`;
}

// -------------------------------------------------------------
// GET: Fetch all provisioned staff members for StaffConsoleView
// -------------------------------------------------------------
export async function GET() {
  try {
    const auth = await verifyAdminAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const staff = await prisma.staff.findMany({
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
        status: true,
        createdAt: true,
      },
      orderBy: [{ role: "asc" }, { fullName: "asc" }],
    });

    return NextResponse.json({ success: true, staff });
  } catch (error: any) {
    console.error("Fetch staff error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch staff records." }, { status: 500 });
  }
}

// -------------------------------------------------------------
// POST: Provision new staff member
// -------------------------------------------------------------
export async function POST(req: Request) {
  try {
    const auth = await verifyAdminAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Forbidden: Admin session required." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ success: false, message: "Invalid JSON payload." }, { status: 400 });
    }

    const { fullName, email, role, department, designation, phone, password, hostelScope } = body;
    let employeeId = body.employeeId;

    if (!fullName?.trim() || !email?.trim() || !role?.trim() || !department?.trim() || !designation?.trim()) {
      return NextResponse.json(
        { success: false, message: "Full Name, Email, Role, Department, and Designation are required." },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const cleanRole = String(role).trim().toUpperCase();
    const cleanDept = String(department).trim();
    const cleanDesig = String(designation).trim();

    // Hierarchy Validation
    const roleConfig = STAFF_HIERARCHY_MAP[cleanRole];
    if (!roleConfig) {
      return NextResponse.json({ success: false, message: `Invalid institutional role: '${cleanRole}'.` }, { status: 400 });
    }

    if (!roleConfig.allowedDepartments.includes(cleanDept)) {
      return NextResponse.json(
        { success: false, message: `Department '${cleanDept}' is not permitted for role '${cleanRole}'.` },
        { status: 400 }
      );
    }

    if (!roleConfig.allowedDesignations.includes(cleanDesig)) {
      return NextResponse.json(
        { success: false, message: `Designation '${cleanDesig}' is not permitted for role '${cleanRole}'.` },
        { status: 400 }
      );
    }

    // Unique HOD per Department check
    if (cleanRole === "HOD") {
      const existingHod = await prisma.staff.findFirst({
        where: {
          role: "HOD",
          department: cleanDept,
          status: "ACTIVE",
        },
        select: { fullName: true },
      });

      if (existingHod) {
        return NextResponse.json(
          { success: false, message: `Department '${cleanDept}' already has an active HOD (${existingHod.fullName}).` },
          { status: 409 }
        );
      }
    }

    // Resolve or generate Employee ID
    if (!employeeId || !String(employeeId).trim()) {
      employeeId = await generateUniqueEmployeeId();
    }
    const cleanEmpId = String(employeeId).trim().toUpperCase();

    // Check collision
    const existing = await prisma.staff.findFirst({
      where: {
        OR: [{ email: cleanEmail }, { employeeId: cleanEmpId }],
      },
      select: { email: true, employeeId: true },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message:
            existing.email === cleanEmail
              ? "A staff account with this email address already exists."
              : "A staff account with this Employee ID already exists.",
        },
        { status: 409 }
      );
    }

    const rawPassword = password && String(password).trim().length > 0 ? String(password).trim() : generateSecureTempPassword();
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    const departmentRecord = await prisma.department.findFirst({
      where: { name: { equals: cleanDept, mode: "insensitive" } },
      select: { id: true },
    });

    const newStaff = await prisma.staff.create({
      data: {
        fullName: String(fullName).trim(),
        email: cleanEmail,
        employeeId: cleanEmpId,
        role: cleanRole as any,
        department: cleanDept,
        designation: cleanDesig,
        phone: phone ? String(phone).trim() : null,
        hostelScope: hostelScope ? String(hostelScope).trim() : null,
        primaryDepartmentId: departmentRecord?.id || null,
        passwordHash,
        status: "ACTIVE",
        mustChangePassword: !password,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        employeeId: true,
        role: true,
        department: true,
        designation: true,
        hostelScope: true,
        status: true,
      },
    });

    // Send email invitation if SMTP configured
    const emailUser = process.env.EMAIL_SERVER_USER?.trim();
    const emailPass = process.env.EMAIL_SERVER_PASSWORD?.replace(/\s+/g, "").trim();

    if (emailUser && emailPass) {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
        const loginLink = `${baseUrl}/staff/login`;

        const transporter = nodemailer.createTransport({
          host: "smtp.gmail.com",
          port: 465,
          secure: true,
          auth: { user: emailUser, pass: emailPass },
        });

        await transporter.sendMail({
          from: process.env.EMAIL_FROM || emailUser,
          to: cleanEmail,
          subject: "Staff Portal Account Provisioned — College ERP",
          html: `
            <div style="font-family: sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #e6e1da; border-radius: 16px; background-color: #ffffff;">
              <h2 style="color: #e9680b; margin-top: 0;">Welcome to Staff Portal</h2>
              <p style="color: #1d1a17; font-size: 14px;">
                Hello <strong>${newStaff.fullName}</strong>,<br/>
                An institutional account has been provisioned for you in <strong>${newStaff.department}</strong> as <strong>${newStaff.designation}</strong>.
              </p>
              <div style="background-color: #fbfaf8; border: 1px solid #e6e1da; border-radius: 12px; padding: 16px; margin: 16px 0;">
                <p style="margin: 0 0 6px; font-size: 13px; color: #1d1a17;"><strong>Employee ID:</strong> ${newStaff.employeeId}</p>
                <p style="margin: 0 0 6px; font-size: 13px; color: #1d1a17;"><strong>Login Email:</strong> ${cleanEmail}</p>
                <p style="margin: 0; font-size: 13px; color: #1d1a17;"><strong>Temporary Access Key:</strong> <code style="font-weight: bold; background: #fff0e4; color: #e9680b; padding: 2px 6px; border-radius: 4px;">${rawPassword}</code></p>
              </div>
              <p style="text-align: center; margin: 20px 0;">
                <a href="${loginLink}" style="background-color: #e9680b; color: #fff; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; font-size: 13px; display: inline-block;">Access Staff Portal</a>
              </p>
            </div>
          `,
        });
      } catch (mailError) {
        console.error("Non-critical SMTP failure during staff provisioning:", mailError);
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Staff member provisioned successfully.",
        staff: newStaff,
        rawKey: !password ? rawPassword : null,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Staff creation error:", error);
    return NextResponse.json({ success: false, message: error.message || "Failed to create staff." }, { status: 500 });
  }
}

// -------------------------------------------------------------
// PATCH: Mutate account status (ACTIVE <-> SUSPENDED)
// -------------------------------------------------------------
export async function PATCH(req: Request) {
  try {
    const auth = await verifyAdminAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Forbidden: Admin session required." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body || !body.id || !body.status) {
      return NextResponse.json({ success: false, message: "Staff ID and status are required." }, { status: 400 });
    }

    const { id, status } = body;
    const rawStatus = String(status).toUpperCase();

    if (rawStatus !== "ACTIVE" && rawStatus !== "SUSPENDED") {
      return NextResponse.json(
        { success: false, message: `Invalid status: '${status}'. Allowed values: ACTIVE, SUSPENDED.` },
        { status: 400 }
      );
    }

    const targetStatus: "ACTIVE" | "SUSPENDED" = rawStatus;

    const staffToUpdate = await prisma.staff.findUnique({
      where: { id },
      select: { id: true, email: true, role: true },
    });

    if (!staffToUpdate) {
      return NextResponse.json({ success: false, message: "Staff record not found." }, { status: 404 });
    }

    // Root account protection
    if (staffToUpdate.email.toLowerCase() === "admin@gec.ac.in") {
      return NextResponse.json(
        { success: false, message: "Permission Denied: The master institutional root account cannot be suspended." },
        { status: 403 }
      );
    }

    const updated = await prisma.staff.update({
      where: { id },
      data: { status: targetStatus },
      select: {
        id: true,
        fullName: true,
        email: true,
        employeeId: true,
        role: true,
        department: true,
        designation: true,
        status: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Account status updated to ${targetStatus}.`,
      staff: updated,
    });
  } catch (error: any) {
    console.error("Staff status update error:", error);
    return NextResponse.json({ success: false, message: error.message || "Failed to update staff status." }, { status: 500 });
  }
}

// -------------------------------------------------------------
// DELETE: Remove a staff member record
// -------------------------------------------------------------
export async function DELETE(req: Request) {
  try {
    const auth = await verifyAdminAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Forbidden: Admin session required." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, message: "Staff ID is required." }, { status: 400 });
    }

    const staffToDelete = await prisma.staff.findUnique({
      where: { id },
      select: { id: true, email: true, role: true },
    });

    if (!staffToDelete) {
      return NextResponse.json({ success: false, message: "Staff record not found." }, { status: 404 });
    }

    // Master account protection
    if (staffToDelete.email.toLowerCase() === "admin@gec.ac.in") {
      return NextResponse.json(
        { success: false, message: "Action Denied: The master root account cannot be removed." },
        { status: 403 }
      );
    }

    // Check if staff has active foreign key dependencies
    const assignedTicketsCount = await prisma.grievanceTicket.count({
      where: { assignedTo: id },
    });

    if (assignedTicketsCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot delete: Staff has ${assignedTicketsCount} assigned grievances on record. Please set account to SUSPENDED instead.`,
        },
        { status: 409 }
      );
    }

    await prisma.staff.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Staff member record removed successfully.",
    });
  } catch (error: any) {
    console.error("Delete staff error:", error);
    return NextResponse.json({ success: false, message: error.message || "Failed to remove staff record." }, { status: 500 });
  }
}