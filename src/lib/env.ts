export function validateEnvironment() {
  const required = [
    "DATABASE_URL",
    "ADMIN_SESSION_SECRET",
    "STAFF_SESSION_SECRET",
    "STUDENT_SESSION_SECRET",
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `[FATAL CONFIG ERROR] Missing required environment variables: ${missing.join(", ")}. Please define them in .env.`
    );
  }

  const secrets = ["ADMIN_SESSION_SECRET", "STAFF_SESSION_SECRET", "STUDENT_SESSION_SECRET"];
  for (const s of secrets) {
    const val = process.env[s] || "";
    if (val.length < 32) {
      console.warn(
        `[SECURITY WARNING] Environment secret ${s} is shorter than 32 characters. Consider running 'openssl rand -base64 32' to ensure strong cryptographic signing.`
      );
    }
  }
}

// Auto-run validation in non-test node environments
if (process.env.NODE_ENV !== "test") {
  try {
    validateEnvironment();
  } catch (err: any) {
    if (process.env.NODE_ENV === "production") {
      console.error(err.message);
    }
  }
}