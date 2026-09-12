const DAILY_FINE_RATE = 5.0; // ₹5.00 per day past dueDate

export interface FineBreakdown {
  isOverdue: boolean;
  overdueDays: number;
  calculatedFine: number;
}

export function computeOverdueFine(dueDateStr: string, returnDateStr?: string | null): FineBreakdown {
  const due = new Date(dueDateStr);
  const cutoff = returnDateStr ? new Date(returnDateStr) : new Date();

  // Strip hours to ensure fair calendar day computation
  due.setHours(0, 0, 0, 0);
  cutoff.setHours(0, 0, 0, 0);

  if (cutoff.getTime() <= due.getTime()) {
    return {
      isOverdue: false,
      overdueDays: 0,
      calculatedFine: 0,
    };
  }

  const diffMs = cutoff.getTime() - due.getTime();
  const overdueDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const calculatedFine = overdueDays * DAILY_FINE_RATE;

  return {
    isOverdue: true,
    overdueDays,
    calculatedFine,
  };
}