import crypto from "crypto";
import nodemailer from "nodemailer";
import dns from "dns/promises";

interface OTPStoreItem {
  code: string;
  expiresAt: number;
  attempts: number;
}

const globalOtpStore = global as unknown as { otpCache?: Map<string, OTPStoreItem> };
if (!globalOtpStore.otpCache) {
  globalOtpStore.otpCache = new Map<string, OTPStoreItem>();
}
const otpCache = globalOtpStore.otpCache;

export function generateSecureOTP(length: number = 6): string {
  const digits = "0123456789";
  let otp = "";
  const randomBytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    otp += digits[randomBytes[i] % 10];
  }
  return otp;
}

export function saveOTP(identifier: string, code: string, ttlMinutes: number = 10): void {
  const cleanId = identifier.toLowerCase().trim();
  otpCache.set(cleanId, {
    code,
    expiresAt: Date.now() + ttlMinutes * 60 * 1000,
    attempts: 0,
  });
}

export function verifyOTP(identifier: string, code: string): { success: boolean; message: string } {
  const cleanId = identifier.toLowerCase().trim();
  const entry = otpCache.get(cleanId);

  if (!entry) {
    return { success: false, message: "No active verification code found. Request a new OTP." };
  }

  if (Date.now() > entry.expiresAt) {
    otpCache.delete(cleanId);
    return { success: false, message: "The verification code has expired. Request a new one." };
  }

  if (entry.attempts >= 5) {
    otpCache.delete(cleanId);
    return { success: false, message: "Too many failed attempts. Request a new verification code." };
  }

  if (entry.code !== code.trim()) {
    entry.attempts += 1;
    return { success: false, message: "Incorrect verification code. Please check and try again." };
  }

  otpCache.delete(cleanId);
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
      subject: "Verification Code — GEC Kishanganj",
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: auto; padding: 28px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff;">
          <span style="font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: #d97706; text-transform: uppercase;">GEC KISHANGANJ</span>
          <h2 style="color: #0f172a; margin: 6px 0 16px 0; font-size: 20px;">Email Verification Code</h2>
          <p style="color: #475569; font-size: 13px; line-height: 1.6; margin: 0 0 20px 0;">
            Hello <strong>${fullName}</strong>,<br />
            Use the 6-digit confirmation code below to verify your email address:
          </p>
          <div style="text-align: center; margin: 24px 0;">
            <span style="display: inline-block; font-family: monospace; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #0f172a; background: #f8fafc; padding: 12px 28px; border-radius: 12px; border: 1px dashed #cbd5e1;">
              ${otp}
            </span>
          </div>
          <p style="color: #94a3b8; font-size: 11px; margin: 0; line-height: 1.5;">
            This code is valid for 10 minutes and can only be used once. Do not share this code with anyone.
          </p>
        </div>
      `,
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