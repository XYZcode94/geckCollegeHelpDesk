export interface ResourceDetail {
  slug: string;
  title: string;
  category: string;
  badge: string;
  description: string;
  summary: string;
  keyFeatures: string[];
  tables?: {
    heading: string;
    columns: string[];
    rows: string[][];
  };
  downloads?: {
    name: string;
    size: string;
    type: string;
    url?: string;
  }[];
  contactPerson: {
    name: string;
    role: string;
    email: string;
    phone: string;
    office: string;
  };
  importantNotice?: string;
}

export const resourcesData: Record<string, ResourceDetail> = {
  library: {
    slug: "library",
    title: "Central Library Services",
    category: "Academic Support",
    badge: "Open 24/7",
    description: "State-of-the-art learning resource center housing extensive technical literature, journals, and digital research terminals.",
    summary: "The Central Academic Library spans multiple floors with over 85,000 physical volumes, subscriptions to IEEE, ACM, Springer, and Elsevier, and dedicated quiet study carrels with high-speed internet.",
    keyFeatures: [
      "Access to IEEE Xplore, ScienceDirect & Scopus e-databases",
      "Automated RFID check-in and checkout kiosks",
      "Air-conditioned reading hall open 24/7 during examination weeks",
      "Reprography and thesis plagiarism verification services"
    ],
    tables: {
      heading: "Floor & Section Matrix",
      columns: ["Floor", "Section", "Access Hours", "Facilities"],
      rows: [
        ["Ground Floor", "Circulation & Issue Desk", "08:00 AM - 08:00 PM", "Book Return, Member Cards, New Arrivals"],
        ["1st Floor", "Engineering & Tech Stacks", "08:00 AM - 11:00 PM", "CSE, AIML, ECE, EE, Mech, Civil Textbooks"],
        ["2nd Floor", "Periodicals & Digital Library", "24 Hours (ID required)", "60 High-End Workstations, IEEE Terminal Access"],
        ["3rd Floor", "Silent Research Cubicles", "24 Hours", "Individual Study Pods, Group Discussion Rooms"]
      ]
    },
    downloads: [
      { name: "Digital Library Access Setup Guide", size: "1.4 MB", type: "PDF" },
      { name: "Book Reservation & Renewal Rules", size: "450 KB", type: "PDF" },
      { name: "IEEE Remote Access Configuration Manual", size: "820 KB", type: "PDF" }
    ],
    contactPerson: {
      name: "Dr. Alok Verma",
      role: "Chief Librarian",
      email: "library@geckishanganj.ac.in",
      phone: "+91 1800-001-9911",
      office: "Library Admin Block, Ground Floor"
    },
    importantNotice: "Students must present their active digital college ID card at RFID gates for entry after 09:00 PM."
  },

  notices: {
    slug: "notices",
    title: "Official Notice Board",
    category: "Announcements",
    badge: "Updated Daily",
    description: "Official notifications, academic circulars, semester deadlines, and university directives.",
    summary: "Stay up to date with official administrative circulars, registration schedules, fee guidelines, and scholarship notices.",
    keyFeatures: [
      "Verified digital notifications signed by the Registrar",
      "Downloadable circulars with official document reference numbers",
      "SMS and email broadcast alerts for urgent notifications",
      "Archive directory of preceding semester records"
    ],
    tables: {
      heading: "Latest Active Circulars (Academic Year 2026-27)",
      columns: ["Ref No.", "Date", "Subject / Notification", "Target Audience"],
      rows: [
        ["CIR-2026/89", "Aug 28, 2026", "Mid-Semester Examination Form Submission Window", "B.Tech All Branches (Sem III, V, VII)"],
        ["CIR-2026/88", "Aug 24, 2026", "National Merit Scholarship Application Portal Open", "1st & 2nd Year Enrolled Students"],
        ["CIR-2026/87", "Aug 20, 2026", "Campus Placement Drive: Registrations Open", "Final Year (CSE, AIML, ECE)"],
        ["CIR-2026/86", "Aug 15, 2026", "Holiday Declaration: Independence Day Observance", "All Students & Staff"]
      ]
    },
    downloads: [
      { name: "Examination Form Guideline Circular", size: "620 KB", type: "PDF" },
      { name: "Scholarship Criteria and Application Form", size: "1.1 MB", type: "PDF" }
    ],
    contactPerson: {
      name: "Prof. S. R. Chatterjee",
      role: "Dean of Academic Affairs",
      email: "academics@geckishanganj.ac.in",
      phone: "+91 1800-001-9911",
      office: "Administrative Block, Room 102"
    },
    importantNotice: "All circulars posted on this board constitute legally binding institute announcements."
  },

  calendar: {
    slug: "calendar",
    title: "Academic Calendar 2026-27",
    category: "Schedules",
    badge: "Official Schedule",
    description: "Detailed timeline of instructional days, examinations, technical festivals, and vacation periods.",
    summary: "The Academic Calendar provides comprehensive scheduling for both Odd and Even semesters to facilitate curriculum delivery.",
    keyFeatures: [
      "Explicit breakdown of instructional days and minimum attendance cutoff points",
      "Dates for Mid-Term Exams, End-Semester Lab Vivas, and Final Theory Exams",
      "Schedules for Annual Technical Fest and Annual Sports Meet",
      "Gazetted institutional holiday lists"
    ],
    tables: {
      heading: "Odd Semester Milestone Roadmap (2026-27)",
      columns: ["Milestone Event", "Commencement Date", "Completion Date", "Remarks"],
      rows: [
        ["Commencement of Classes", "August 01, 2026", "—", "Teaching commences for Sem III, V, VII"],
        ["Mid-Semester Examinations", "October 06, 2026", "October 14, 2026", "Centralized slotting"],
        ["Annual Tech Fest: 'Utkarsh 2026'", "November 05, 2026", "November 07, 2026", "Inter-college events"],
        ["End-Semester Lab Practicals", "November 24, 2026", "November 30, 2026", "External examiner evaluations"],
        ["Final Theory Examinations", "December 04, 2026", "December 22, 2026", "AICTE/BEU standardized"]
      ]
    },
    downloads: [
      { name: "Complete Academic Calendar 2026-27 (Printable)", size: "2.1 MB", type: "PDF" },
      { name: "Institutional Gazetted Holiday List 2026", size: "340 KB", type: "PDF" }
    ],
    contactPerson: {
      name: "Dr. Kavita Kulkarni",
      role: "Academic Coordinator",
      email: "academic.calendar@geckishanganj.ac.in",
      phone: "+91 1800-001-9911",
      office: "Academic Section, Main Building"
    }
  },

  exams: {
    slug: "exams",
    title: "Exam Schedule & Seating",
    category: "Examinations",
    badge: "Spring 2026",
    description: "Datesheets, hall ticket verifications, room allocations, and exam guidelines.",
    summary: "The Office of the Controller of Examinations oversees all end-semester theory evaluations, practical vivas, and seating configurations.",
    keyFeatures: [
      "Digital hall ticket download with security barcoding",
      "Seating arrangements mapped across lecture halls and auditoriums",
      "Guidelines regarding scientific calculator approvals and barred electronic devices",
      "Procedures for grade re-evaluations and photocopy requests"
    ],
    tables: {
      heading: "Upcoming Mid-Semester Examination Slots",
      columns: ["Date & Shift", "Branches", "Course Code & Name", "Seating Block"],
      rows: [
        ["Oct 06 (09:30 AM - 12:30 PM)", "CSE & AIML", "CS-301: Data Structures & Algorithms", "Lecture Complex Block A (L-101 to L-110)"],
        ["Oct 06 (02:00 PM - 05:00 PM)", "ECE & EE", "EC-302: Analog Electronic Circuits", "Lecture Complex Block B (L-201 to L-208)"],
        ["Oct 07 (09:30 AM - 12:30 PM)", "MECH & Civil", "ME-303: Fluid Mechanics & Thermodynamics", "Workshop Block Exam Hall 1 & 2"],
        ["Oct 08 (09:30 AM - 12:30 PM)", "All Branches", "MA-301: Engineering Mathematics III", "Central Auditorium & Blocks A/B"]
      ]
    },
    downloads: [
      { name: "Mid-Semester Detailed Datesheet (All Branches)", size: "980 KB", type: "PDF" },
      { name: "Hall Ticket Download Instructions", size: "420 KB", type: "PDF" },
      { name: "Examination Conduct & Code of Ethics", size: "510 KB", type: "PDF" }
    ],
    contactPerson: {
      name: "Dr. P. N. Mishra",
      role: "Controller of Examinations",
      email: "coe@geckishanganj.ac.in",
      phone: "+91 1800-001-9911",
      office: "Examination Wing, Block C"
    },
    importantNotice: "Admit cards must be stamped by the department HOD prior to entering the exam venue."
  },

  curriculum: {
    slug: "curriculum",
    title: "Syllabus & Curriculum",
    category: "Academics",
    badge: "AICTE Aligned",
    description: "Credit structures, prerequisites, course outcomes, and elective course catalogs.",
    summary: "Comprehensive four-year curriculum schemes designed in consultation with academic bodies and industry leaders to ensure mastery over core engineering domains.",
    keyFeatures: [
      "Outcome-Based Education (OBE) curriculum aligned with national engineering frameworks",
      "Interdisciplinary Open Electives across AI, Cloud Computing, Smart Infrastructure, and Robotics",
      "Mandatory capstone project and summer internship credit allocations",
      "Continuous internal assessment (CIA) grading distributions"
    ],
    tables: {
      heading: "Credit Distribution Framework (Total: 160 Credits)",
      columns: ["Category", "Code", "Credit Share", "Target Domains"],
      rows: [
        ["Basic Sciences (BSC)", "BSC", "24 Credits", "Physics, Mathematics, Chemistry"],
        ["Engineering Sciences (ESC)", "ESC", "20 Credits", "Basic Electrical, Engineering Mechanics, CAD"],
        ["Program Core (PCC)", "PCC", "64 Credits", "Branch-Specific Fundamental Courses & Labs"],
        ["Professional Electives (PEC)", "PEC", "18 Credits", "Domain Specializations & Industry Tracks"],
        ["Open Electives (OEC)", "OEC", "12 Credits", "Interdisciplinary & Emerging Tech Options"],
        ["Project & Internship (PROJ)", "PROJ", "15 Credits", "Major Capstone, Minor Project, Industry Internship"],
        ["Humanities & Management (HSMC)", "HSMC", "07 Credits", "Technical Communication, Ethics, Economics"]
      ]
    },
    downloads: [
      { name: "Computer Science & Engineering Full Curriculum", size: "3.2 MB", type: "PDF" },
      { name: "Artificial Intelligence & ML Full Curriculum", size: "2.8 MB", type: "PDF" },
      { name: "Electronics & Communication Full Curriculum", size: "2.9 MB", type: "PDF" },
      { name: "Electrical Engineering Full Curriculum", size: "2.6 MB", type: "PDF" },
      { name: "Mechanical Engineering Full Curriculum", size: "3.1 MB", type: "PDF" },
      { name: "Civil Engineering Full Curriculum", size: "2.7 MB", type: "PDF" }
    ],
    contactPerson: {
      name: "Dr. B. K. Sengupta",
      role: "Head of Curriculum Development",
      email: "curriculum@geckishanganj.ac.in",
      phone: "+91 1800-001-9911",
      office: "Academic Council Chambers, Room 204"
    }
  },

  timetable: {
    slug: "timetable",
    title: "Class & Lab Timetable",
    category: "Schedules",
    badge: "Semester I-VIII",
    description: "Weekly schedules for lectures, tutorial slots, practical laboratory batches, and seminar hours.",
    summary: "Weekly class schedules configured to balance lectures, hands-on lab practicals, and self-study periods.",
    keyFeatures: [
      "Zero timetable overlap between major core classes and interdisciplinary electives",
      "Dedicated 3-hour continuous lab blocks with faculty mentor supervision",
      "Designated library and sports hours each week",
      "Batch-specific room allotments with smartboard-equipped lecture halls"
    ],
    tables: {
      heading: "Standard Master Lecture Grid Matrix",
      columns: ["Slot / Time", "Period Type", "Standard Duration", "Primary Activities"],
      rows: [
        ["08:30 AM - 09:30 AM", "Slot 1 (Theory)", "60 Minutes", "Core Lecture Modules"],
        ["09:30 AM - 10:30 AM", "Slot 2 (Theory)", "60 Minutes", "Core Lecture Modules"],
        ["10:45 AM - 12:45 PM", "Lab Block A", "120 Minutes", "Hands-On Practical Experiments"],
        ["12:45 PM - 01:45 PM", "Lunch Recess", "60 Minutes", "Campus Dining & Rest"],
        ["01:45 PM - 03:45 PM", "Lab Block B / Electives", "120 Minutes", "Advanced Simulations / Seminars"],
        ["03:45 PM - 05:00 PM", "Tutorial & Mentorship", "75 Minutes", "Doubt Resolution & Project Consultations"]
      ]
    },
    downloads: [
      { name: "CSE & AIML Master Timetable (PDF)", size: "1.2 MB", type: "PDF" },
      { name: "ECE & EE Master Timetable (PDF)", size: "1.1 MB", type: "PDF" },
      { name: "MECH & Civil Master Timetable (PDF)", size: "1.3 MB", type: "PDF" }
    ],
    contactPerson: {
      name: "Prof. Arvind Trivedi",
      role: "Dean of Scheduling & Timetables",
      email: "timetable@geckishanganj.ac.in",
      phone: "+91 1800-001-9911",
      office: "Academic Planning Office, Block B"
    }
  },

  alumni: {
    slug: "alumni",
    title: "Alumni Network Portal",
    category: "Networking",
    badge: "Active Network",
    description: "Connect with graduates across technology firms, research laboratories, public sector units, and entrepreneurship.",
    summary: "The GEC Kishanganj Alumni Association connects enrolled students with graduates for career mentorship, mock interviews, and technical guidance.",
    keyFeatures: [
      "1-on-1 Alumni Mentorship matching program for pre-final and final year students",
      "Annual Campus Alumni Meet & Regional Interactive Chapters",
      "Alumni-guided webinars on competitive examinations (GATE, ESE) and industry placement",
      "Student entrepreneurship guidance network"
    ],
    tables: {
      heading: "Distinguished Alumni in Professional Leadership",
      columns: ["Alumnus Name", "Branch", "Current Designation", "Organization"],
      rows: [
        ["Pooja Kumari", "CSE", "Software Development Engineer", "Leading Cloud Enterprise"],
        ["Rahul Kumar", "AIML", "Data Scientist", "Analytics & AI Group"],
        ["Vikramaditya Roy", "ECE", "Hardware Systems Engineer", "Semiconductor Solutions"],
        ["Siddharth Singh", "MECH", "Operations & Project Manager", "Infrastructure Engineering"]
      ]
    },
    downloads: [
      { name: "Alumni Mentorship Application Booklet", size: "850 KB", type: "PDF" },
      { name: "Annual Alumni Association Report", size: "2.4 MB", type: "PDF" }
    ],
    contactPerson: {
      name: "Mrs. Shweta Anand",
      role: "Alumni Relations Officer",
      email: "alumni@geckishanganj.ac.in",
      phone: "+91 1800-001-9911",
      office: "Alumni Affairs Desk, Main Admin Block"
    }
  },

  career: {
    slug: "career",
    title: "Career & Placement Cell",
    category: "Training",
    badge: "Active Placement Cell",
    description: "Industry internships, placement preparation bootcamps, coding contests, and recruitment drives.",
    summary: "The Training & Placement Cell facilitates recruitment drives, technical preparation workshops, and career counseling sessions for all engineering departments.",
    keyFeatures: [
      "Regular on-campus and pool-campus placement drives",
      "Aptitude, reasoning, soft-skills, and technical mock interview training",
      "Coordinated summer internship programs across government and industrial bodies",
      "Guidance for higher studies and public sector engineering opportunities"
    ],
    tables: {
      heading: "Department Placement Overview",
      columns: ["Department", "Major Placement Areas", "Key Industry Focus"],
      rows: [
        ["Computer Science & Engineering (CSE)", "Software Engineering, Cloud, Full Stack", "IT Services & Product Development"],
        ["AI & Machine Learning (AIML)", "Data Analytics, Machine Learning, Automation", "Data Science & Applied Intelligence"],
        ["Electronics & Comm. (ECE)", "Embedded Systems, IoT, Telecommunications", "VLSI & Core Electronics"],
        ["Electrical Engineering (EE)", "Power Systems, Automation, Renewable Energy", "Energy & Core Engineering"],
        ["Mechanical Engineering (MECH)", "Automotive, Manufacturing, Thermal Systems", "Industrial Plants & Automation"],
        ["Civil Engineering (Civil)", "Structural Design, Highway Projects, Geotech", "Infrastructure Development"]
      ]
    },
    downloads: [
      { name: "Placement Brochure & Guidelines", size: "3.8 MB", type: "PDF" },
      { name: "Student Placement Policy & Code of Conduct", size: "540 KB", type: "PDF" },
      { name: "Standard Technical Resume Template", size: "290 KB", type: "DOCX" }
    ],
    contactPerson: {
      name: "Mr. Rajan Saxena",
      role: "Training & Placement Officer (TPO)",
      email: "tpo@geckishanganj.ac.in",
      phone: "+91 1800-001-9911",
      office: "Training & Placement Cell, Block A"
    }
  },

  counseling: {
    slug: "counseling",
    title: "Counseling & Student Wellness",
    category: "Support",
    badge: "100% Confidential",
    description: "Academic mentoring, stress management guidance, and psychological counseling support.",
    summary: "The Student Wellness Center provides a confidential, supportive environment for students to seek guidance on academic workload, personal challenges, and career navigation.",
    keyFeatures: [
      "Dedicated faculty advisors and professional student counseling support",
      "Stress relief sessions and academic pressure mitigation workshops",
      "Peer mentorship network connecting senior students with incoming batches",
      "Strict confidentiality policy ensuring complete personal privacy"
    ],
    tables: {
      heading: "Student Wellness Sessions & Availability",
      columns: ["Service", "In-Charge / Advisor", "Availability", "Mode"],
      rows: [
        ["Academic & Career Stress Guidance", "Faculty Advisory Cell", "Mon-Fri (02:00 PM - 05:00 PM)", "In-Person"],
        ["Personal Counseling Support", "Student Counselor", "Tue & Thu (10:00 AM - 01:00 PM)", "In-Person / Confidential"],
        ["Hostel Resident Wellness Check", "Warden Advisory Desk", "Wednesday (05:00 PM - 07:00 PM)", "Hostel Office"],
        ["24/7 Crisis Tele-Support", "Institutional Helpline", "24 Hours / 7 Days", "Toll-Free Helpline"]
      ]
    },
    downloads: [
      { name: "Student Mental Wellness & Stress Toolkit", size: "1.7 MB", type: "PDF" },
      { name: "Academic Transition Guide for Freshers", size: "950 KB", type: "PDF" }
    ],
    contactPerson: {
      name: "Dr. Shalini Rao",
      role: "Student Counselor & Advisor",
      email: "wellness@geckishanganj.ac.in",
      phone: "+91 1800-001-9911",
      office: "Student Wellness Center, East Wing"
    },
    importantNotice: "All sessions are strictly confidential. No records are disclosed to unauthorized divisions."
  },

  health: {
    slug: "health",
    title: "Campus Health Services",
    category: "Medical",
    badge: "24/7 Emergency",
    description: "On-campus dispensary, first-aid station, medical officer consultation, and emergency dispatch.",
    summary: "The Campus Health Center provides primary medical care, first-aid support, routine diagnostic assessments, and immediate ambulance coordination for students and staff.",
    keyFeatures: [
      "On-duty Medical Officer and nursing assistance during campus hours",
      "Observation beds, emergency medication kits, and first-aid facilities",
      "Free basic health checkups and prescribed standard medicines",
      "Dedicated government ambulance coordination on 24/7 standby"
    ],
    tables: {
      heading: "Dispensary Consultation Schedule",
      columns: ["Service", "Attending Medical Officer", "Timings", "Room No."],
      rows: [
        ["General OPD Consultation", "Medical Officer", "Mon to Sat (09:00 AM - 02:00 PM)", "Dispensary Room 1"],
        ["Emergency & First-Aid", "Nursing Staff on Duty", "24 Hours / 7 Days", "Emergency Ward"],
        ["Routine Health Checkup", "Visiting Physician", "Wed & Fri (02:30 PM - 04:30 PM)", "Consultation Room"]
      ]
    },
    downloads: [
      { name: "Student Health & Safety Handbook", size: "1.5 MB", type: "PDF" },
      { name: "Emergency Medical Contacts & Protocol", size: "780 KB", type: "PDF" }
    ],
    contactPerson: {
      name: "Dr. Hemant Joshi",
      role: "Medical Officer In-Charge",
      email: "medical@geckishanganj.ac.in",
      phone: "+91 1800-001-9912",
      office: "Campus Dispensary, Ground Floor"
    },
    importantNotice: "In case of urgent medical crises on campus, contact the 24/7 Medical & Ambulance Dispatch line at +91 1800-001-9912."
  },

  "sports-facilities": {
    slug: "sports-facilities",
    title: "Sports & Athletic Facilities",
    category: "Campus Life",
    badge: "Campus Grounds",
    description: "Indoor and outdoor athletic infrastructure promoting fitness, inter-college tournaments, and recreation.",
    summary: "Government Engineering College Kishanganj features expansive sports grounds supporting cricket, football, volleyball, badminton, athletics, and indoor recreation.",
    keyFeatures: [
      "Large central outdoor sports ground for cricket, football, and athletics",
      "Dedicated volleyball and badminton playing courts",
      "Indoor game facilities for table tennis, chess, and carrom",
      "Annual Inter-Branch Sports Tournament fostering student sportsmanship"
    ],
    tables: {
      heading: "Sports Areas & Operating Timings",
      columns: ["Facility / Arena", "Location", "Operating Hours", "Equipment Issue"],
      rows: [
        ["Main Sports Ground", "Central Campus Grounds", "05:30 AM - 07:30 PM", "Sports Room Issue"],
        ["Badminton Courts", "Activity Complex", "06:00 AM - 08:30 PM", "Student ID Required"],
        ["Volleyball Court", "Hostel Grounds", "06:00 AM - 07:30 PM", "Open Access"],
        ["Indoor Games Arena", "Student Recreation Center", "04:00 PM - 08:30 PM", "Student ID Required"]
      ]
    },
    downloads: [
      { name: "Sports Facility Guidelines", size: "420 KB", type: "PDF" },
      { name: "Annual Sports Meet Schedule & Rules", size: "1.1 MB", type: "PDF" }
    ],
    contactPerson: {
      name: "Coach Mohan Das",
      role: "Sports Coordinator",
      email: "sports@geckishanganj.ac.in",
      phone: "+91 1800-001-9911",
      office: "Sports Department, Main Building"
    }
  }
};