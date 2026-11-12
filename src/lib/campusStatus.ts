const CAMPUS_STATUS_ORIGIN = "https://campus-status.invalid";

export function normalizeCampusDestination(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const route = value.trim();
  if (
    !route ||
    route.length > 2048 ||
    !route.startsWith("/") ||
    route.startsWith("//") ||
    /[\\\u0000-\u001f]/.test(route)
  ) {
    return null;
  }

  try {
    const destination = new URL(route, CAMPUS_STATUS_ORIGIN);
    return destination.origin === CAMPUS_STATUS_ORIGIN ? route : null;
  } catch {
    return null;
  }
}
