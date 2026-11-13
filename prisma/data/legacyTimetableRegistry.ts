// Historical source data for the one-time timetable migration only.
export interface PeriodSlot {
  slot: number;
  time: string;
  subject: string;
  code: string;
  faculty: string;
  room: string;
  isLab?: boolean;
}

export interface DayRoutine {
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  periods: PeriodSlot[];
}

export interface BranchTimetable {
  branchCode: string;
  branchName: string;
  semester: number;
  session: string;
  effectiveFrom: string;
  classCoordinator: string;
  roomNo: string;
  pdfUrl: string;
  schedule: DayRoutine[];
}

export const TIMETABLE_REGISTRY: BranchTimetable[] = [
  {
    branchCode: "CSE",
    branchName: "Computer Science & Engineering",
    semester: 5,
    session: "2026–2027 (Odd Sem)",
    effectiveFrom: "01 August 2026",
    classCoordinator: "Prof. Abishek Kumar Ravi",
    roomNo: "Lecture Hall LH-204, Academic Block",
    pdfUrl: "/documents/routines/CSE_Sem5_Routine_2026.pdf",
    schedule: [
      {
        day: "Monday",
        periods: [
          { slot: 1, time: "10:00 AM – 11:00 AM", subject: "Database Management Systems", code: "PCC-CS501", faculty: "Prof. A. K. Ravi", room: "LH-204" },
          { slot: 2, time: "11:00 AM – 12:00 PM", subject: "Formal Language & Automata Theory", code: "PCC-CS502", faculty: "Dr. Sandeep Agrawal", room: "LH-204" },
          { slot: 3, time: "12:00 PM – 01:00 PM", subject: "Operating Systems", code: "PCC-CS503", faculty: "Prof. Vikash Kumar", room: "LH-204" },
          { slot: 4, time: "01:00 PM – 02:00 PM", subject: "Lunch Recess & Library Break", code: "RECESS", faculty: "Campus Cafeteria", room: "Central Hall" },
          { slot: 5, time: "02:00 PM – 05:00 PM", subject: "Database Management Systems Laboratory (Batch A & B)", code: "PCC-CS501P", faculty: "Prof. A. K. Ravi / Sri Ramesh Kr.", room: "Computer Lab 2", isLab: true },
        ],
      },
      {
        day: "Tuesday",
        periods: [
          { slot: 1, time: "10:00 AM – 11:00 AM", subject: "Design & Analysis of Algorithms", code: "PCC-CS504", faculty: "Prof. Md. Tariq", room: "LH-204" },
          { slot: 2, time: "11:00 AM – 12:00 PM", subject: "Operating Systems", code: "PCC-CS503", faculty: "Prof. Vikash Kumar", room: "LH-204" },
          { slot: 3, time: "12:00 PM – 01:00 PM", subject: "Database Management Systems", code: "PCC-CS501", faculty: "Prof. A. K. Ravi", room: "LH-204" },
          { slot: 4, time: "01:00 PM – 02:00 PM", subject: "Lunch Recess", code: "RECESS", faculty: "Campus Dining", room: "Central Hall" },
          { slot: 5, time: "02:00 PM – 05:00 PM", subject: "Operating Systems System Programming Lab", code: "PCC-CS503P", faculty: "Prof. Vikash Kumar", room: "Software Lab 1", isLab: true },
        ],
      },
      {
        day: "Wednesday",
        periods: [
          { slot: 1, time: "10:00 AM – 11:00 AM", subject: "Formal Language & Automata Theory", code: "PCC-CS502", faculty: "Dr. Sandeep Agrawal", room: "LH-204" },
          { slot: 2, time: "11:00 AM – 12:00 PM", subject: "Design & Analysis of Algorithms", code: "PCC-CS504", faculty: "Prof. Md. Tariq", room: "LH-204" },
          { slot: 3, time: "12:00 PM – 01:00 PM", subject: "Constitution of India / Humanities", code: "MC-501", faculty: "Guest Lecturer", room: "LH-204" },
          { slot: 4, time: "01:00 PM – 02:00 PM", subject: "Lunch Recess", code: "RECESS", faculty: "Campus Dining", room: "Central Hall" },
          { slot: 5, time: "02:00 PM – 04:00 PM", subject: "Algorithms Problem Solving & Coding Sprint", code: "PCC-CS504P", faculty: "Prof. Md. Tariq", room: "AI & Innovation Lab", isLab: true },
          { slot: 6, time: "04:00 PM – 05:00 PM", subject: "Library Reference & Seminar Reading", code: "LIB-501", faculty: "Sri Suresh Prasad", room: "Central Library" },
        ],
      },
      {
        day: "Thursday",
        periods: [
          { slot: 1, time: "10:00 AM – 11:00 AM", subject: "Operating Systems", code: "PCC-CS503", faculty: "Prof. Vikash Kumar", room: "LH-204" },
          { slot: 2, time: "11:00 AM – 12:00 PM", subject: "Database Management Systems", code: "PCC-CS501", faculty: "Prof. A. K. Ravi", room: "LH-204" },
          { slot: 3, time: "12:00 PM – 01:00 PM", subject: "Formal Language & Automata Theory", code: "PCC-CS502", faculty: "Dr. Sandeep Agrawal", room: "LH-204" },
          { slot: 4, time: "01:00 PM – 02:00 PM", subject: "Lunch Recess", code: "RECESS", faculty: "Campus Dining", room: "Central Hall" },
          { slot: 5, time: "02:00 PM – 04:00 PM", subject: "Web Development & Project Mentorship", code: "PRJ-501", faculty: "Department Committee", room: "Lab Block 3", isLab: true },
          { slot: 6, time: "04:00 PM – 05:00 PM", subject: "Remedial / Doubt Clearing Session", code: "TUT-501", faculty: "Prof. A. K. Ravi", room: "LH-204" },
        ],
      },
      {
        day: "Friday",
        periods: [
          { slot: 1, time: "10:00 AM – 11:00 AM", subject: "Design & Analysis of Algorithms", code: "PCC-CS504", faculty: "Prof. Md. Tariq", room: "LH-204" },
          { slot: 2, time: "11:00 AM – 12:00 PM", subject: "Open Elective - I (Cloud Computing)", code: "OEC-CS501", faculty: "Faculty Coordinator", room: "LH-204" },
          { slot: 3, time: "12:00 PM – 01:00 PM", subject: "Competitive Coding & Aptitude", code: "TRAIN-501", faculty: "TPO Training Squad", room: "LH-204" },
          { slot: 4, time: "01:00 PM – 02:00 PM", subject: "Lunch Recess", code: "RECESS", faculty: "Campus Dining", room: "Central Hall" },
          { slot: 5, time: "02:00 PM – 05:00 PM", subject: "Industrial Internship Assessment & Colloquium", code: "PROJ-INT", faculty: "Dr. Sandeep Agrawal", room: "Seminar Hall", isLab: true },
        ],
      },
      {
        day: "Saturday",
        periods: [
          { slot: 1, time: "10:00 AM – 12:00 PM", subject: "e-Yantra & Robotics Project Prototyping", code: "CLUB-ROBOTICS", faculty: "Club Advisors", room: "Robotics Hub", isLab: true },
          { slot: 2, time: "12:00 PM – 01:00 PM", subject: "Sports & Physical Fitness Recreation", code: "SPORTS-ACT", faculty: "Sports Committee", room: "Sports Ground" },
        ],
      },
    ],
  },
  {
    branchCode: "AIML",
    branchName: "Computer Science & Engineering (AI & Machine Learning)",
    semester: 5,
    session: "2026–2027 (Odd Sem)",
    effectiveFrom: "01 August 2026",
    classCoordinator: "Dr. Sandeep Agrawal",
    roomNo: "Lecture Hall LH-205, Academic Block",
    pdfUrl: "/documents/routines/AIML_Sem5_Routine_2026.pdf",
    schedule: [
      {
        day: "Monday",
        periods: [
          { slot: 1, time: "10:00 AM – 11:00 AM", subject: "Machine Learning Foundations", code: "PCC-AI501", faculty: "Dr. Sandeep Agrawal", room: "LH-205" },
          { slot: 2, time: "11:00 AM – 12:00 PM", subject: "Natural Language Processing", code: "PCC-AI502", faculty: "Prof. Md. Tariq", room: "LH-205" },
          { slot: 3, time: "12:00 PM – 01:00 PM", subject: "Operating Systems", code: "PCC-CS503", faculty: "Prof. Vikash Kumar", room: "LH-205" },
          { slot: 4, time: "01:00 PM – 02:00 PM", subject: "Lunch Recess", code: "RECESS", faculty: "Campus Dining", room: "Central Hall" },
          { slot: 5, time: "02:00 PM – 05:00 PM", subject: "Machine Learning with Python Lab", code: "PCC-AI501P", faculty: "Dr. Sandeep Agrawal", room: "AI Lab 1", isLab: true },
        ],
      },
      {
        day: "Tuesday",
        periods: [
          { slot: 1, time: "10:00 AM – 11:00 AM", subject: "Deep Learning Architectures", code: "PCC-AI503", faculty: "Guest Faculty (AI)", room: "LH-205" },
          { slot: 2, time: "11:00 AM – 12:00 PM", subject: "Operating Systems", code: "PCC-CS503", faculty: "Prof. Vikash Kumar", room: "LH-205" },
          { slot: 3, time: "12:00 PM – 01:00 PM", subject: "Machine Learning Foundations", code: "PCC-AI501", faculty: "Dr. Sandeep Agrawal", room: "LH-205" },
          { slot: 4, time: "01:00 PM – 02:00 PM", subject: "Lunch Recess", code: "RECESS", faculty: "Campus Dining", room: "Central Hall" },
          { slot: 5, time: "02:00 PM – 05:00 PM", subject: "NLP & Language Model Lab", code: "PCC-AI502P", faculty: "Prof. Md. Tariq", room: "AI Lab 2", isLab: true },
        ],
      },
    ],
  },
  {
    branchCode: "CIVIL",
    branchName: "Civil Engineering",
    semester: 5,
    session: "2026–2027 (Odd Sem)",
    effectiveFrom: "01 August 2026",
    classCoordinator: "Prof. Manoj Paswan",
    roomNo: "Lecture Hall LH-101, Civil Block",
    pdfUrl: "/documents/routines/Civil_Sem5_Routine_2026.pdf",
    schedule: [
      {
        day: "Monday",
        periods: [
          { slot: 1, time: "10:00 AM – 11:00 AM", subject: "Design of RC Structures", code: "PCC-CE501", faculty: "Prof. Manoj Paswan", room: "LH-101" },
          { slot: 2, time: "11:00 AM – 12:00 PM", subject: "Geotechnical Engineering", code: "PCC-CE502", faculty: "Prof. K. N. Singh", room: "LH-101" },
          { slot: 3, time: "12:00 PM – 01:00 PM", subject: "Hydrology & Water Resources", code: "PCC-CE503", faculty: "Faculty Civil", room: "LH-101" },
          { slot: 4, time: "01:00 PM – 02:00 PM", subject: "Lunch Recess", code: "RECESS", faculty: "Campus Dining", room: "Central Hall" },
          { slot: 5, time: "02:00 PM – 05:00 PM", subject: "Soil Mechanics & Geotechnical Lab", code: "PCC-CE502P", faculty: "Prof. K. N. Singh", room: "Soil Mechanics Lab", isLab: true },
        ],
      },
    ],
  },
  {
    branchCode: "MECH",
    branchName: "Mechanical Engineering",
    semester: 5,
    session: "2026–2027 (Odd Sem)",
    effectiveFrom: "01 August 2026",
    classCoordinator: "Prof. Anil Sharma",
    roomNo: "Lecture Hall LH-108, Workshop Block",
    pdfUrl: "/documents/routines/ME_Sem5_Routine_2026.pdf",
    schedule: [
      {
        day: "Monday",
        periods: [
          { slot: 1, time: "10:00 AM – 11:00 AM", subject: "Heat Transfer Operations", code: "PCC-ME501", faculty: "Prof. Anil Sharma", room: "LH-108" },
          { slot: 2, time: "11:00 AM – 12:00 PM", subject: "Design of Machine Elements", code: "PCC-ME502", faculty: "Dr. B. S. Ram", room: "LH-108" },
          { slot: 3, time: "12:00 PM – 01:00 PM", subject: "Manufacturing Processes-II", code: "PCC-ME503", faculty: "Faculty ME", room: "LH-108" },
          { slot: 4, time: "01:00 PM – 02:00 PM", subject: "Lunch Recess", code: "RECESS", faculty: "Campus Dining", room: "Central Hall" },
          { slot: 5, time: "02:00 PM – 05:00 PM", subject: "Heat Transfer Laboratory Session", code: "PCC-ME501P", faculty: "Prof. Anil Sharma", room: "Thermal Lab", isLab: true },
        ],
      },
    ],
  },
  {
    branchCode: "EE",
    branchName: "Electrical Engineering",
    semester: 5,
    session: "2026–2027 (Odd Sem)",
    effectiveFrom: "01 August 2026",
    classCoordinator: "Prof. Santosh Ray",
    roomNo: "Lecture Hall LH-201, Academic Block",
    pdfUrl: "/documents/routines/EE_Sem5_Routine_2026.pdf",
    schedule: [
      {
        day: "Monday",
        periods: [
          { slot: 1, time: "10:00 AM – 11:00 AM", subject: "Power Systems - I", code: "PCC-EE501", faculty: "Prof. Santosh Ray", room: "LH-201" },
          { slot: 2, time: "11:00 AM – 12:00 PM", subject: "Control Systems Engineering", code: "PCC-EE502", faculty: "Faculty EE", room: "LH-201" },
          { slot: 3, time: "12:00 PM – 01:00 PM", subject: "Microprocessors & Microcontrollers", code: "PCC-EE503", faculty: "Prof. Md. Tariq Anwar", room: "LH-201" },
          { slot: 4, time: "01:00 PM – 02:00 PM", subject: "Lunch Recess", code: "RECESS", faculty: "Campus Dining", room: "Central Hall" },
          { slot: 5, time: "02:00 PM – 05:00 PM", subject: "Control Systems Simulation Lab", code: "PCC-EE502P", faculty: "Faculty EE", room: "Simulation Lab", isLab: true },
        ],
      },
    ],
  },
  {
    branchCode: "ECE",
    branchName: "Electronics & Communication Engineering",
    semester: 5,
    session: "2026–2027 (Odd Sem)",
    effectiveFrom: "01 August 2026",
    classCoordinator: "Prof. Md. Tariq Anwar",
    roomNo: "Lecture Hall LH-202, Academic Block",
    pdfUrl: "/documents/routines/ECE_Sem5_Routine_2026.pdf",
    schedule: [
      {
        day: "Monday",
        periods: [
          { slot: 1, time: "10:00 AM – 11:00 AM", subject: "Digital Signal Processing", code: "PCC-EC501", faculty: "Prof. Md. Tariq Anwar", room: "LH-202" },
          { slot: 2, time: "11:00 AM – 12:00 PM", subject: "Electromagnetic Waves & Antennas", code: "PCC-EC502", faculty: "Faculty ECE", room: "LH-202" },
          { slot: 3, time: "12:00 PM – 01:00 PM", subject: "Microprocessor & Interfacing", code: "PCC-EC503", faculty: "Dr. Sandeep Agrawal", room: "LH-202" },
          { slot: 4, time: "01:00 PM – 02:00 PM", subject: "Lunch Recess", code: "RECESS", faculty: "Campus Dining", room: "Central Hall" },
          { slot: 5, time: "02:00 PM – 05:00 PM", subject: "DSP MATLAB Simulation Lab", code: "PCC-EC501P", faculty: "Prof. Md. Tariq Anwar", room: "DSP Lab", isLab: true },
        ],
      },
    ],
  },
];