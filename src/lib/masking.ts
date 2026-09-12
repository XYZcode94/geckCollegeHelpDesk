export function maskName(name: string): string {
  if (!name || name.trim().length === 0) return "Student";
  const parts = name.trim().split(/\s+/);
  return parts
    .map((part) => {
      if (part.length <= 2) return part;
      return `${part[0]}${"*".repeat(part.length - 2)}${part[part.length - 1]}`;
    })
    .join(" ");
}

export function maskRollNumber(roll: string): string {
  if (!roll || roll.length < 4) return roll;
  const visibleStart = 2;
  const visibleEnd = 2;
  const maskedLength = Math.max(roll.length - (visibleStart + visibleEnd), 2);
  return `${roll.slice(0, visibleStart)}${"*".repeat(maskedLength)}${roll.slice(-visibleEnd)}`;
}