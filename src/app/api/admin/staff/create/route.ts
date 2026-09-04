import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { jwtVerify } from "jose";
import nodemailer from "nodemailer";
import prisma from "@/lib/prisma";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "college_super_secure_jwt_secret_key_2026"
);

// Hierarchy map for strict backend authorization & validation
const STAFF_HIERARCHY_MAP: Record<
  string,
  {
    allowedDepartments: string[];
    allowedDesignations: string[];
  }
> = {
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
  ADMIN: {
    allowedDepartments: ["System Administration", "Executive Office"],
    allowedDesignations: ["System Administrator", "IT Director"],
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

export async function POST(req: Request) {
  try {
    // 1. Session verification via admin_session cookie
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Administrative session missing." },
        { status: 401 }
      );
    }

    let adminPayload: any;
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      adminPayload = payload;
    } catch {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Invalid or expired admin session." },
        { status: 401 }
      );
    }

    if (adminPayload.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Forbidden: Administrative role required." },
        { status: 403 }
      );
    }

    // 2. Parse & validate request payload
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request payload." },
        { status: 400 }
      );
    }

    const { fullName, email, role, department, designation, phone, password } = body;
    let employeeId = body.employeeId;

    if (!fullName || !email || !role || !department || !designation) {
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

    // 3. Strict Server-Side Hierarchy Validation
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

    // 4. Institutional Singleton Rules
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

    // 5. Employee ID resolution
    if (!employeeId || !String(employeeId).trim()) {
      employeeId = await generateUniqueEmployeeId();
    }
    const cleanEmpId = String(employeeId).trim().toUpperCase();

    // 6. Duplicate collision check (Email or Employee ID)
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

    // 7. Password generation & hashing
    const rawPassword =
      password && String(password).trim().length > 0
        ? String(password).trim()
        : generateSecureTempPassword();

    const passwordHash = await bcrypt.hash(rawPassword, 10);

    // 8. Create staff record
    const newStaff = await prisma.staff.create({
      data: {
        fullName: String(fullName).trim(),
        email: cleanEmail,
        employeeId: cleanEmpId,
        role: cleanRole as any,
        department: cleanDept,
        designation: cleanDesig,
        phone: phone ? String(phone).trim() : null,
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
        status: true,
      },
    });

    // 9. Non-blocking email delivery via Nodemailer
    const emailUser = process.env.EMAIL_SERVER_USER?.trim();
    const emailPass = process.env.EMAIL_SERVER_PASSWORD?.replace(/\s+/g, "").trim();

    if (emailUser && emailPass) {
      try {
        const baseUrl =
          process.env.NEXT_PUBLIC_APP_URL ||
          process.env.NEXTAUTH_URL ||
          "http://localhost:3000";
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
          subject: "Staff Portal Account Provisioned — GEC",
          html: `
            <div style="font-family: sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
              <h2 style="color: #4f46e5; margin-top: 0;">Welcome to Staff Portal</h2>
              <p style="color: #475569; font-size: 14px;">
                Hello <strong>${newStaff.fullName}</strong>,<br/>
                An institutional account has been provisioned for you in the <strong>${newStaff.department}</strong> as <strong>${newStaff.designation}</strong>.
              </p>
              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 16px 0;">
                <p style="margin: 0 0 6px; font-size: 13px;"><strong>Employee ID:</strong> ${newStaff.employeeId}</p>
                <p style="margin: 0 0 6px; font-size: 13px;"><strong>Login Email:</strong> ${cleanEmail}</p>
                <p style="margin: 0; font-size: 13px;"><strong>Access Key:</strong> <code style="font-weight: bold; background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">${rawPassword}</code></p>
              </div>
              <p style="text-align: center; margin: 20px 0;">
                <a href="${loginLink}" style="background-color: #4f46e5; color: #fff; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; font-size: 13px; display: inline-block;">Access Staff Portal</a>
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
  } catch (error: any) {
    console.error("Fatal staff creation error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error during staff creation." },
      { status: 500 }
    );
  }
}