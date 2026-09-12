export type NoticeCategory =
  | "ACADEMIC"
  | "EXAMINATION"
  | "ADMISSION"
  | "HOSTEL"
  | "SCHOLARSHIP"
  | "SPORTS"
  | "PLACEMENT"
  | "GENERAL";

export type TargetAudience = "ALL" | "STUDENTS" | "FACULTY" | "STAFF";

export interface CampusNoticeItem {
  id: string;
  title: string;
  slug: string;
  category: NoticeCategory;
  targetAudience: TargetAudience;
  content: string;
  attachmentUrl: string | null;
  attachmentName: string | null;
  isPinned: boolean;
  isActive: boolean;
  publishedAt: string;
  expiresAt: string | null;
  author: {
    id: string;
    fullName: string;
    designation: string;
  };
}

export interface NoticeMetrics {
  totalNotices: number;
  activeNotices: number;
  pinnedNotices: number;
  academicNotices: number;
}