export type BookStatus = "AVAILABLE" | "ISSUED" | "LOST" | "MAINTENANCE";
export type TransactionStatus = "ISSUED" | "RETURNED" | "LOST";

export interface LibraryBook {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher: string | null;
  edition: string | null;
  totalCopies: number;
  availableCopies: number;
  status: BookStatus;
  createdAt: string;
}

export interface CirculationTransaction {
  id: string;
  bookId: string;
  studentId: string;
  issuedDate: string;
  dueDate: string;
  returnDate: string | null;
  fineAmount: number;
  status: TransactionStatus;
  book: {
    id: string;
    title: string;
    isbn: string;
  };
  student: {
    id: string;
    fullName: string;
    rollNo: string;
  };
}

export interface LibraryOverviewMetrics {
  totalTitles: number;
  activeIssues: number;
  overdueIssues: number;
  pendingTicketsCount: number;
}