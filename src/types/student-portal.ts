import type { FeeType, PaymentStatus, PaymentReceipt } from "@/types/accounts";
import type { TransactionStatus } from "@/types/library";

export interface StudentFeeLedgerItem {
  id: string;
  receiptNumber: string | null;
  feeType: FeeType;
  semester: number;
  academicYear: string;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  dueDate: string;
  paymentDate: string | null;
  paymentMode: string | null;
  status: PaymentStatus;
  remarks: string | null;
}

export interface StudentActiveLoanItem {
  id: string;
  issuedDate: string;
  dueDate: string;
  returnDate: string | null;
  fineAmount: number;
  status: TransactionStatus;
  book: {
    id: string;
    title: string;
    isbn: string;
    author: string;
  };
}

export interface StudentPortalFinancials {
  student: {
    id: string;
    fullName: string;
    rollNo: string;
    regNo: string;
    department: string;
    currentSemester: number;
  };
  feeRecords: StudentFeeLedgerItem[];
  activeLoans: StudentActiveLoanItem[];
}