export interface DepartmentTimetableSlot {
  id: string;
  dayOfWeek: "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY";
  timeSlot: string;
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  roomNumber: string;
  semester: number;
}

export interface DepartmentStudentRosterItem {
  id: string;
  rollNo: string;
  regNo: string;
  fullName: string;
  email: string;
  currentSemester: number;
  branch: string;
  cgpa?: number;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
}