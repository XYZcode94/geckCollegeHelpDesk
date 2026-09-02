export interface PasswordValidationRules {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
}

export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
  rules: PasswordValidationRules;
}

// Allowed special characters: @$!%*?&#^()_-+={}[\]:;"'<>,./\\|~`
const SPECIAL_CHAR_REGEX = /[@$!%*?&#^()_\-+={}[\]:;"'<>,./\\|~`]/;

/**
 * Validates a password against strong password security policies:
 * - Minimum 8 characters
 * - At least 1 uppercase letter (A-Z)
 * - At least 1 lowercase letter (a-z)
 * - At least 1 numeric digit (0-9)
 * - At least 1 special symbol (@$!%*?&#...)
 */
export function validatePassword(password: string): PasswordValidationResult {
  const rules: PasswordValidationRules = {
    minLength: (password || "").length >= 8,
    hasUppercase: /[A-Z]/.test(password || ""),
    hasLowercase: /[a-z]/.test(password || ""),
    hasNumber: /\d/.test(password || ""),
    hasSpecialChar: SPECIAL_CHAR_REGEX.test(password || ""),
  };

  const errors: string[] = [];

  if (!rules.minLength) {
    errors.push("Password must be at least 8 characters long.");
  }
  if (!rules.hasUppercase) {
    errors.push("Password must contain at least one uppercase letter (A-Z).");
  }
  if (!rules.hasLowercase) {
    errors.push("Password must contain at least one lowercase letter (a-z).");
  }
  if (!rules.hasNumber) {
    errors.push("Password must contain at least one number (0-9).");
  }
  if (!rules.hasSpecialChar) {
    errors.push("Password must contain at least one special character (@$!%*?&#...).");
  }

  const isValid = Object.values(rules).every(Boolean);

  return {
    isValid,
    errors,
    rules,
  };
}