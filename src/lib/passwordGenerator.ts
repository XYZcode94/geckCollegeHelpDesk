import { validatePassword } from "@/lib/passwordValidator";

const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SPECIALS = "@$!%*?&#^()_-+={}[]\\:;\"'<>,./|~`";

const ALL_CHARACTERS =
  UPPERCASE + LOWERCASE + NUMBERS + SPECIALS;

/**
 * Returns a cryptographically strong random integer
 * between 0 and max (exclusive).
 */
function secureRandomInt(max: number): number {
  if (max <= 0) {
    throw new Error("max must be greater than 0");
  }

  const array = new Uint32Array(1);
  crypto.getRandomValues(array);

  return array[0] % max;
}

/**
 * Picks one random character from a character set.
 */
function randomChar(characters: string): string {
  return characters[secureRandomInt(characters.length)];
}

/**
 * Cryptographically secure Fisher-Yates shuffle.
 */
function shuffleString(value: string): string {
  const chars = value.split("");

  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join("");
}

/**
 * Generates a strong random password.
 *
 * Guarantees:
 * - Minimum 8 characters
 * - At least 1 uppercase letter
 * - At least 1 lowercase letter
 * - At least 1 number
 * - At least 1 special character
 */
export function generatePassword(length = 12): string {
  if (length < 8) {
    throw new Error("Password length must be at least 8 characters.");
  }

  // Guarantee every required password rule.
  const requiredCharacters = [
    randomChar(UPPERCASE),
    randomChar(LOWERCASE),
    randomChar(NUMBERS),
    randomChar(SPECIALS),
  ];

  // Fill remaining length with characters from all allowed groups.
  for (let i = requiredCharacters.length; i < length; i++) {
    requiredCharacters.push(randomChar(ALL_CHARACTERS));
  }

  const password = shuffleString(requiredCharacters.join(""));

  // Safety check against your existing validator.
  if (!validatePassword(password).isValid) {
    return generatePassword(length);
  }

  return password;
}

/**
 * Generates a 16-character strong password.
 */
export function generateStrongPassword(): string {
  return generatePassword(16);
}
