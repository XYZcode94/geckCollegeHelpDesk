import crypto from "crypto";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import dns from "dns/promises";
import prisma from "@/lib/prisma";
import { renderCollegeEmail } from "@/lib/emailTemplate";

export const MAX_OTP_ATTEMPTS = 5;

// Unambiguous uppercase alphanumeric alphabet (excludes lookalikes 0/O, 1/I/L)
// 32^6 = 1,073,741,824 combinations (>1,000x harder to guess than 6 digits)
const OTP_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const OTP_DIGITS = "23456789";
const OTP_ALPHABET = `${OTP_LETTERS}${OTP_DIGITS}`;
export const OTP_PATTERN = /^[A-Z0-9]{6}$/;

export function normalizeOTP(code: string): string {
  return String(code ?? "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

export function isValidOTPFormat(code: string, length: number = 6): boolean {
  const normalized = normalizeOTP(code);
  return normalized.length === length && /^[A-Z0-9]+$/.test(normalized);
}

/**
 * Generates a cryptographically secure alphanumeric OTP guaranteed to contain
 * both uppercase letters and digits (e.g., "K7M4R9").
 */
export function generateSecureOTP(length: number = 6): string {
  const chars: string[] = [];
  if (length >= 4) {
    // Guarantee strong mix: at least 2 letters and 2 digits
    chars.push(OTP_LETTERS[crypto.randomInt(0, OTP_LETTERS.length)]);
    chars.push(OTP_LETTERS[crypto.randomInt(0, OTP_LETTERS.length)]);
    chars.push(OTP_DIGITS[crypto.randomInt(0, OTP_DIGITS.length)]);
    chars.push(OTP_DIGITS[crypto.randomInt(0, OTP_DIGITS.length)]);
  }
  while (chars.length < length) {
    chars.push(OTP_ALPHABET[crypto.randomInt(0, OTP_ALPHABET.length)]);
  }
  // Fisher-Yates shuffle using crypto.randomInt
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }
  return chars.join("");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function saveOTP(
  identifier: string,
  code: string,
  ttlMinutes: number = 10
): Promise<void> {
  const cleanId = identifier.toLowerCase().trim();
  const normalizedCode = normalizeOTP(code);
  const otpHash = await bcrypt.hash(normalizedCode, 10);
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  await prisma.otpVerification.upsert({
    where: { email: cleanId },
    update: {
      otpHash,
      attempts: 0,
      expiresAt,
    },
    create: {
      email: cleanId,
      otpHash,
      attempts: 0,
      expiresAt,
    },
  });
}

export async function verifyOTP(
  identifier: string,
  code: string
): Promise<{ success: boolean; message: string }> {
  const cleanId = identifier.toLowerCase().trim();
  const cleanCode = normalizeOTP(code);
  const now = new Date();

  const entry = await prisma.otpVerification.findUnique({
    where: { email: cleanId },
  });

  if (!entry) {
    return {
      success: false,
      message: "No active verification code found. Request a new OTP.",
    };
  }

  if (now > entry.expiresAt) {
    await prisma.otpVerification.deleteMany({
      where: { id: entry.id, otpHash: entry.otpHash },
    });
    return {
      success: false,
      message: "The verification code has expired. Request a new one.",
    };
  }

  if (entry.attempts >= MAX_OTP_ATTEMPTS) {
    await prisma.otpVerification.deleteMany({
      where: { id: entry.id, otpHash: entry.otpHash },
    });
    return {
      success: false,
      message: "Too many failed attempts. Request a new verification code.",
    };
  }

  // Atomically reserve one attempt before running bcrypt so parallel requests
  // across serverless instances cannot bypass the 5-attempt limit.
  const reserved = await prisma.otpVerification.updateMany({
    where: {
      id: entry.id,
      otpHash: entry.otpHash,
      expiresAt: { gt: now },
      attempts: { lt: MAX_OTP_ATTEMPTS },
    },
    data: {
      attempts: { increment: 1 },
    },
  });

  if (reserved.count === 0) {
    const current = await prisma.otpVerification.findUnique({
      where: { email: cleanId },
    });
    if (!current || current.id !== entry.id || current.otpHash !== entry.otpHash) {
      return {
        success: false,
        message: "No active verification code found. Request a new OTP.",
      };
    }
    if (new Date() > current.expiresAt) {
      await prisma.otpVerification.deleteMany({
        where: { id: current.id, otpHash: current.otpHash },
      });
      return {
        success: false,
        message: "The verification code has expired. Request a new one.",
      };
    }
    await prisma.otpVerification.deleteMany({
      where: { id: current.id, otpHash: current.otpHash },
    });
    return {
      success: false,
      message: "Too many failed attempts. Request a new verification code.",
    };
  }

  const isMatch = await bcrypt.compare(cleanCode, entry.otpHash);

  if (!isMatch) {
    const exhausted = entry.attempts + 1 >= MAX_OTP_ATTEMPTS;
    if (exhausted) {
      await prisma.otpVerification.deleteMany({
        where: {
          id: entry.id,
          otpHash: entry.otpHash,
          attempts: { gte: MAX_OTP_ATTEMPTS },
        },
      });
      return {
        success: false,
        message: "Too many failed attempts. Request a new verification code.",
      };
    }
    return {
      success: false,
      message: "Incorrect verification code. Please check and try again.",
    };
  }

  // Atomically consume the OTP on success so it cannot be replayed.
  const consumed = await prisma.otpVerification.deleteMany({
    where: {
      id: entry.id,
      otpHash: entry.otpHash,
      expiresAt: { gt: new Date() },
    },
  });

  if (consumed.count === 0) {
    return {
      success: false,
      message: "The verification code has already been used or expired. Request a new OTP.",
    };
  }

  return { success: true, message: "OTP verified successfully." };
}

/**
 * Validates domain resolution with fallback support for standard mail providers
 */
export async function verifyEmailDomainExists(email: string): Promise<boolean> {
  const domain = email.split("@")[1]?.toLowerCase().trim();
  if (!domain) return false;

  // Well-known operational providers to bypass local resolver hiccups
  const knownProviders = [
    "gmail.com",
    "googlemail.com",
    "yahoo.com",
    "outlook.com",
    "hotmail.com",
    "icloud.com",
    "geckishanganj.org",
    "geckishanganj.ac.in",
  ];

  if (knownProviders.includes(domain)) {
    return true;
  }

  try {
    const mxRecords = await dns.resolveMx(domain);
    return Boolean(mxRecords && mxRecords.length > 0);
  } catch (error: any) {
    // Flag domain as non-existent only if DNS explicitly returns NXDOMAIN or no record
    if (error?.code === "ENOTFOUND" || error?.code === "ENODATA") {
      return false;
    }
    // For DNS timeouts or local networking restrictions, allow SMTP dispatch to attempt delivery
    return true;
  }
}

/**
 * Sends OTP email and verifies successful delivery to the mail server
 */
export async function sendOTPEmail(
  email: string,
  fullName: string,
  otp: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const cleanEmail = email.toLowerCase().trim();

    // 1. Verify target domain structure
    const domainValid = await verifyEmailDomainExists(cleanEmail);
    if (!domainValid) {
      return {
        success: false,
        message: "Email domain does not exist or cannot receive mail. Please check your email ID or use another one.",
      };
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_SERVER_USER?.trim(),
        pass: process.env.EMAIL_SERVER_PASSWORD?.replace(/\s+/g, "").trim(),
      },
    });

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_SERVER_USER,
      to: cleanEmail,
      subject: "Verification Code — GEC Kishanganj Student Portal",
      html: renderCollegeEmail({
        portalLabel: "Email Verification",
        heading: "Verify Your Email Address",
        recipientName: fullName,
        accent: "student",
        introHtml:
          "Use the secure 6-character alphanumeric verification code below to confirm your email address on the GEC Kishanganj Student Portal:",
        otpCode: otp,
        otpLabel: "Verification Code (Letters & Numbers)",
        otpExpiryText: "Case-insensitive · Valid for 10 minutes · Single-use only",
        footerSecurityNote:
          "Do not share this code with anyone. If you did not request this verification, you can safely ignore this email.",
      }),
    });

    // Handle immediate recipient rejections from the mail relay
    if (info.rejected && info.rejected.length > 0) {
      return {
        success: false,
        message: "Email address does not exist or was rejected by the mail server. Please check your email ID or use another one.",
      };
    }

    return { success: true };
  } catch (err: any) {
    const errorText = String(err?.message || "").toLowerCase();

    if (
      errorText.includes("recipient") ||
      errorText.includes("550") ||
      errorText.includes("mailbox unavailable") ||
      errorText.includes("user not found") ||
      errorText.includes("invalid address")
    ) {
      return {
        success: false,
        message: "Email address does not exist. Please check your email ID or use another one.",
      };
    }

    return {
      success: false,
      message: "Unable to dispatch verification email. Please check your email address or try again.",
    };
  }
}
