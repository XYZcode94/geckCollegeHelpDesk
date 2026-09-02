export interface BEUExamEntry {
  id: string;
  title: string;
  semesterNumber: number;
  sessionYear: string;
  batch: string;
  examHeld: string;
  publishedDate: string;
  examId: string;
  isLatest?: boolean;
}

export const beuExamDirectory: BEUExamEntry[] = [
  {
    id: "btech-sem5-2025-may2026",
    title: "B.Tech 5th Semester Examination 2025",
    semesterNumber: 5,
    sessionYear: "2025",
    batch: "2023-27",
    examHeld: "May/2026",
    publishedDate: "21/08/2026",
    examId: "250105",
    isLatest: true,
  },
  {
    id: "btech-sem3-2025-apr2026",
    title: "B.Tech 3rd Semester Examination 2025",
    semesterNumber: 3,
    sessionYear: "2025",
    batch: "2024-28",
    examHeld: "April/2026",
    publishedDate: "20/08/2026",
    examId: "250103",
    isLatest: true,
  },
  {
    id: "btech-sem8-2026-may2026",
    title: "B.Tech 8th Semester Examination 2026",
    semesterNumber: 8,
    sessionYear: "2026",
    batch: "2022-26",
    examHeld: "May/2026",
    publishedDate: "24/06/2026",
    examId: "260108",
  },
  {
    id: "btech-sem1-2025-jan2026",
    title: "B.Tech 1st Semester Examination 2025",
    semesterNumber: 1,
    sessionYear: "2025",
    batch: "2025-29",
    examHeld: "January/2026",
    publishedDate: "23/05/2026",
    examId: "250101",
  },
  {
    id: "btech-sem7-2025-feb2026",
    title: "B.Tech. 7th Semester Examination, 2025",
    semesterNumber: 7,
    sessionYear: "2025",
    batch: "2022-26",
    examHeld: "February/2026",
    publishedDate: "29/04/2026",
    examId: "250107",
  },
  {
    id: "btech-sem4-2025-dec2025",
    title: "B.Tech. 4th Semester Examination, 2025",
    semesterNumber: 4,
    sessionYear: "2025",
    batch: "2023-27",
    examHeld: "December/2025",
    publishedDate: "20/03/2026",
    examId: "250104",
  },
  {
    id: "btech-sem2-2025-nov2025",
    title: "B.Tech. 2nd Semester Examination, 2025",
    semesterNumber: 2,
    sessionYear: "2025",
    batch: "2024-28",
    examHeld: "November/2025",
    publishedDate: "13/03/2026",
    examId: "250102",
  },
  {
    id: "btech-sem6-2025-nov2025",
    title: "B.Tech. 6th Semester Examination, 2025",
    semesterNumber: 6,
    sessionYear: "2025",
    batch: "2022-26",
    examHeld: "November/2025",
    publishedDate: "16/01/2026",
    examId: "250106",
  },
  {
    id: "btech-sem3-2024-jul2025",
    title: "B.Tech. 3rd Semester Examination, 2024",
    semesterNumber: 3,
    sessionYear: "2024",
    batch: "2023-27",
    examHeld: "July/2025",
    publishedDate: "25/11/2025",
    examId: "240103",
  },
  {
    id: "btech-sem5-2024-jul2025",
    title: "B.Tech. 5th Semester Examination, 2024",
    semesterNumber: 5,
    sessionYear: "2024",
    batch: "2022-26",
    examHeld: "July/2025",
    publishedDate: "25/10/2025",
    examId: "240105",
  },
  {
    id: "btech-sem1-2024-may2025",
    title: "B.Tech. 1st Semester Examination, 2024",
    semesterNumber: 1,
    sessionYear: "2024",
    batch: "2024-28",
    examHeld: "May/2025",
    publishedDate: "17/09/2025",
    examId: "240101",
  },
];