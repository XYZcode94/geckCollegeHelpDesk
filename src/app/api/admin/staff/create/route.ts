import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { jwtVerify } from "jose";
import nodemailer from "nodemailer";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { getBearerToken, getJwtSecret, getUnifiedAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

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

async function checkAdminPrivilege(req?: Request): Promise<boolean> {
  // Check standard admin_session cookie or Bearer token first
  const cookieStore = await cookies();
  const adminToken = cookieStore.get("admin_session")?.value || (await getBearerToken(req));

  if (adminToken) {
    try {
      const { payload } = await jwtVerify(adminToken, getJwtSecret());
      const role = String(payload.role || "").toUpperCase();
      if (role === "ADMIN" || role === "SUPER_ADMIN") return true;
    } catch {
      // Fall through to secondary checks
    }
  }

  // Check helper abstractions
  try {
    const staffAuth = await getAuthorizedStaff();
    if (staffAuth?.session?.role === "ADMIN" || staffAuth?.session?.role === "SUPER_ADMIN") {
      return true;
    }
  } catch {
    // Continue
  }

  try {
    const adminSession = await getUnifiedAdminSession(req);
    const normalizedRole = String(adminSession?.role || "").toUpperCase();
    if (normalizedRole === "ADMIN" || normalizedRole === "SUPER_ADMIN") {
      return true;
    }
  } catch {
    // Continue
  }

  return false;
}

export async function POST(req: Request) {
  try {
    const isAuthorized = await checkAdminPrivilege(req);
    if (!isAuthorized) {
      return NextResponse.json(
        { success: false, message: "Forbidden: Administrative authority required." },
        { status: 403 }
      );
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request payload." },
        { status: 400 }
      );
    }

    const { fullName, email, role, department, designation, phone, password, hostelScope } = body;
    let employeeId = body.employeeId;

    if (!fullName?.trim() || !email?.trim() || !role?.trim() || !department?.trim() || !designation?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Full Name, Email, Role, Department, and Designation are required.",
        },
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
      return NextResponse.json(
        { success: false, message: `Invalid institutional role: '${cleanRole}'.` },
        { status: 400 }
      );
    }

    if (!roleConfig.allowedDepartments.includes(cleanDept)) {
      return NextResponse.json(
        {
          success: false,
          message: `Department '${cleanDept}' is not permitted for role '${cleanRole}'.`,
        },
        { status: 400 }
      );
    }

    if (!roleConfig.allowedDesignations.includes(cleanDesig)) {
      return NextResponse.json(
        {
          success: false,
          message: `Designation '${cleanDesig}' is not permitted for role '${cleanRole}'.`,
        },
        { status: 400 }
      );
    }

    // Singleton HOD validation per Department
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
          {
            success: false,
            message: `Department '${cleanDept}' already has an active HOD (${existingHod.fullName}). Reassign or suspend the current HOD first.`,
          },
          { status: 409 }
        );
      }
    }

    // Auto-generate or sanitize employee ID
    if (!employeeId || !String(employeeId).trim()) {
      employeeId = await generateUniqueEmployeeId();
    }
    const cleanEmpId = String(employeeId).trim().toUpperCase();

    // Collision check
    const existingStaff = await prisma.staff.findFirst({
      where: {
        OR: [{ email: cleanEmail }, { employeeId: cleanEmpId }],
      },
      select: { email: true, employeeId: true },
    });

    if (existingStaff) {
      return NextResponse.json(
        {
          success: false,
          message:
            existingStaff.email === cleanEmail
              ? "A staff account with this email address already exists."
              : "A staff account with this Employee ID already exists.",
        },
        { status: 409 }
      );
    }

    const rawPassword =
      password && String(password).trim().length > 0
        ? String(password).trim()
        : generateSecureTempPassword();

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

    // Send formatted email matching custom portal theme
    const emailUser = process.env.EMAIL_SERVER_USER?.trim();
    const emailPass = process.env.EMAIL_SERVER_PASSWORD?.replace(/\s+/g, "").trim();

    if (emailUser && emailPass) {
      try {
        const baseUrl =
          process.env.NEXT_PUBLIC_APP_URL || "https://geckcollegehelpdesk.vercel.app/";
        const loginLink = `${baseUrl}/staff/login`;

        const transporter = nodemailer.createTransport({
          host: "smtp.gmail.com",
          port: 465,
          secure: true,
          auth: {
            user: emailUser,
            pass: emailPass,
          },
        });

        await transporter.sendMail({
          from: process.env.EMAIL_FROM || emailUser,
          to: cleanEmail,
          subject: "Staff Portal Account Provisioned — College ERP",
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #cfc6b4; border-radius: 16px; background-color: #faf7f0;">
              <h2 style="color: #d9541e; margin-top: 0; font-size: 20px;">Welcome to Staff Portal</h2>
              <p style="color: #111111; font-size: 14px; line-height: 1.6;">
                Hello <strong>${escapeHtml(newStaff.fullName)}</strong>,<br/>
                An institutional account has been provisioned for you in <strong>${escapeHtml(newStaff.department)}</strong> as <strong>${escapeHtml(newStaff.designation)}</strong>.
              </p>
              <div style="background-color: #f3eee3; border: 1px solid #cfc6b4; border-radius: 12px; padding: 16px; margin: 16px 0;">
                <p style="margin: 0 0 8px; font-size: 13px; color: #111111;"><strong>Employee ID:</strong> ${escapeHtml(newStaff.employeeId)}</p>
                <p style="margin: 0 0 8px; font-size: 13px; color: #111111;"><strong>Login Email:</strong> ${escapeHtml(cleanEmail)}</p>
                <p style="margin: 0; font-size: 13px; color: #111111;"><strong>Temporary Access Key:</strong> <code style="font-weight: bold; background: #f2dfd3; color: #d9541e; padding: 2px 6px; border-radius: 4px;">${escapeHtml(rawPassword)}</code></p>
              </div>
              <p style="text-align: center; margin: 24px 0 12px;">
                <a href="${loginLink}" style="background-color: #d9541e; color: #111111; text-decoration: none; padding: 12px 24px; border-radius: 10px; font-weight: bold; font-size: 13px; display: inline-block;">Access Staff Console</a>
              </p>
              <p style="color: #57524a; font-size: 11px; text-align: center; margin-top: 16px;">
                You will be required to set a new permanent password on your first login.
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
        generatedPassword: !password ? rawPassword : null,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Staff creation error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error during staff creation." },
      { status: 500 }
    );
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}