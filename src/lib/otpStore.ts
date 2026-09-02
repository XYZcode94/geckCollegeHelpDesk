// Temporary store for 6-digit OTP verification codes (valid for 10 minutes)
interface OtpEntry {
  newEmail: string;
  otp: string;
  expiresAt: number;
}

// Global variable prevents cache reset during hot-reloads in development
const globalForOtp = global as unknown as { otpCache: Map<string, OtpEntry> };

export const otpCache = globalForOtp.otpCache || new Map<string, OtpEntry>();

if (process.env.NODE_ENV !== "production") globalForOtp.otpCache = otpCache;