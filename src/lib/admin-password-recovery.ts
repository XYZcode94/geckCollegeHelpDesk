import crypto from "crypto";

export function hashAdminResetToken(token: string): string {
  return crypto
    .createHash("sha256")
    .update(`admin-password-reset:${token}`)
    .digest("hex");
}

export function isAdminRecoveryRole(
  role: string
): role is "ADMIN" | "SUPER_ADMIN" {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}
