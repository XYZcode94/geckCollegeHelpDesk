// Deprecated: OTP state has been migrated from in-memory Maps to PostgreSQL.
// - Signup OTPs: prisma.otpVerification via src/lib/otpUtils.ts (saveOTP / verifyOTP)
// - Email change OTPs: prisma.emailChangeRequest
export {};
