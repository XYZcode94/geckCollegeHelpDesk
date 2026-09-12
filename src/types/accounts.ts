export type FeeType =
  | "TUITION"
  | "EXAMINATION"
  | "HOSTEL"
  | "MESS"
  | "LIBRARY_FINE"
  | "LABORATORY"
  | "DEVELOPMENT"
  | "OTHER";

export type PaymentStatus = "PENDING" | "PARTIAL" | "PAID" | "OVERDUE";

export interface FeeRecordItem {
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
  student: {
    id: string;
    fullName: string;
    rollNo: string;
    department: string;
    currentSemester: number;
  };
}

export interface PaymentReceipt {
  receiptNumber: string;
  recordId: string;
  studentName: string;
  rollNo: string;
  department: string;
  feeType: FeeType;
  semester: number;
  academicYear: string;
  amountPaidNow: number;
  remainingDue: number;
  totalBilled: number;
  totalCumulativePaid: number;
  paymentMode: string;
  paymentDate: string;
  cashierName?: string;
  remarks?: string;
}