export interface AcademicCalendarEventRecord {
  id: string;
  dateLabel: string;
  nameHindi: string;
  nameEnglish: string;
  month: string;
  isVacation: boolean;
  category: string | null;
  isFeatured: boolean;
  featuredOrder: number | null;
  sortOrder: number;
}

export interface AcademicCalendarRecord {
  id: string;
  calendarYear: number;
  title: string;
  sourceLabel: string | null;
  pdfUrl: string | null;
  pdfName: string | null;
  pdfVerified: boolean;
  isVerified: boolean;
  isPublished: boolean;
  archivedAt: string | null;
  events: AcademicCalendarEventRecord[];
}
