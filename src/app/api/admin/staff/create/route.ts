import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import prisma from "@/lib/prisma";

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
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request payload." },
        { status: 400 }
      );
    }

    const { fullName, email, department, designation, phone } = body;
    let employeeId = body.employeeId;

    if (!fullName || !email || !department || !designation) {
      return NextResponse.json(
        { success: false, message: "Full Name, Email, Department, and Designation are required." },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();

    // Auto-generate employeeId if omitted or empty
    if (!employeeId || !employeeId.trim()) {
      employeeId = await generateUniqueEmployeeId();
    }
    const cleanEmpId = employeeId.trim().toUpperCase();

    // 1. Check for duplicates in database
    const existingStaff = await prisma.staff.findFirst({
      where: {
        OR: [{ email: cleanEmail }, { employeeId: cleanEmpId }],
      },
    });

    if (existingStaff) {
      return NextResponse.json(
        {
          success: false,
          message:
            existingStaff.email === cleanEmail
              ? "A staff account with this email already exists."
              : "A staff account with this Employee ID already exists.",
        },
        { status: 409 }
      );
    }

    // 2. Generate and hash temporary password
    const tempPassword = generateSecureTempPassword();
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(tempPassword, salt);

    // 3. Save to database
    const newStaff = await prisma.staff.create({
      data: {
        fullName: fullName.trim(),
        email: cleanEmail,
        employeeId: cleanEmpId,
        department: department.trim(),
        designation: designation.trim(),
        phone: phone ? phone.trim() : null,
        passwordHash,
        role: "STAFF",
        status: "ACTIVE",
        mustChangePassword: true,
      },
    });

    // 4. Construct login link
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.NEXTAUTH_URL ||
      "http://localhost:3000";
    const loginLink = `${baseUrl}/staff/login`;

    // 5. Send email with guarded try/catch (does not crash API if SMTP fails)
    let emailSent = false;
    let emailError: string | null = null;

    const emailUser = process.env.EMAIL_SERVER_USER?.trim();
    const emailPass = process.env.EMAIL_SERVER_PASSWORD?.replace(/\s+/g, "").trim();

    if (emailUser && emailPass) {
      try {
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
          subject: "Welcome to Staff Portal — Your Login Credentials",
          html: `
            <div style="font-family: sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
              <h2 style="color: #4f46e5; margin-top: 0;">Staff Account Created</h2>
              <p style="color: #475569; font-size: 14px;">
                Hello <strong>${newStaff.fullName}</strong>,<br/>
                Your staff portal account is active at Government Engineering College.
              </p>
              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 16px 0;">
                <p style="margin: 0 0 6px; font-size: 13px;"><strong>Employee ID:</strong> ${newStaff.employeeId}</p>
                <p style="margin: 0 0 6px; font-size: 13px;"><strong>Email:</strong> ${cleanEmail}</p>
                <p style="margin: 0; font-size: 13px;"><strong>Temporary Password:</strong> <code style="font-weight: bold; background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">${tempPassword}</code></p>
              </div>
              <p style="text-align: center; margin: 20px 0;">
                <a href="${loginLink}" style="background-color: #4f46e5; color: #fff; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; font-size: 13px; display: inline-block;">Sign In to Staff Portal</a>
              </p>
            </div>
          `,
        });
        emailSent = true;
      } catch (err: any) {
        console.error("Nodemailer dispatch failure:", err);
        emailError = err.message || "Failed to send email via SMTP.";
      }
    } else {
      emailError = "SMTP credentials missing in .env.local.";
      console.warn("EMAIL_SERVER_USER or EMAIL_SERVER_PASSWORD not configured.");
    }

    // Always returns valid JSON regardless of email status
    return NextResponse.json(
      {
        success: true,
        message: emailSent
          ? `Staff account created! Credentials sent to ${cleanEmail}.`
          : `Staff account created, but email could not be sent: ${emailError}. Temporary Password: ${tempPassword}`,
        staff: {
          id: newStaff.id,
          fullName: newStaff.fullName,
          email: newStaff.email,
          employeeId: newStaff.employeeId,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Staff creation fatal error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Server error while creating staff." },
      { status: 500 }
    );
  }
}