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
    summary: "The Apex Central Library spans 4 floors with over 85,000 physical volumes, subscriptions to IEEE, ACM, Springer, and Elsevier, and dedicated quiet study carrels with high-speed internet.",
    keyFeatures: [
      "Access to IEEE Xplore, ScienceDirect & Scopus e-databases",
      "Automated RFID check-in and checkout kiosks",
      "Air-conditioned reading hall open 24/7 during exam weeks",
      "Reprography and thesis plagiarism check services"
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
      { name: "IEEE Remote VPN Configuration Manual", size: "820 KB", type: "PDF" }
    ],
    contactPerson: {
      name: "Dr. Alok Verma",
      role: "Chief Librarian",
      email: "library@apextech.edu",
      phone: "+91 1800-123-4580",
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
      heading: "Latest Active Circulars (Spring 2026)",
      columns: ["Ref No.", "Date", "Subject / Notification", "Target Audience"],
      rows: [
        ["CIR-2026/89", "Aug 28, 2026", "Mid-Semester Examination Form Submission Window", "B.Tech All Branches (Sem III, V, VII)"],
        ["CIR-2026/88", "Aug 24, 2026", "National Merit Scholarship Application Portal Open", "1st & 2nd Year Enrolled Students"],
        ["CIR-2026/87", "Aug 20, 2026", "Campus Placement Drive: Google & NVIDIA Registrations", "Final Year (CSE, AIML, ECE)"],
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
      email: "academics@apextech.edu",
      phone: "+91 1800-123-4581",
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
    summary: "The Academic Calendar provides comprehensive scheduling for both Odd and Even semesters to facilitate semester planning and curriculum delivery.",
    keyFeatures: [
      "Explicit breakdown of instructional days and minimum attendance cutoff points",
      "Dates for Mid-Term Exams, End-Semester Lab Vivas, and Final Theory Exams",
      "Schedules for Apex TechFest 'Innovate 2026' and Annual Sports Meet",
      "Gazetted institutional holiday lists"
    ],
    tables: {
      heading: "Odd Semester Milestone Roadmap (2026-27)",
      columns: ["Milestone Event", "Commencement Date", "Completion Date", "Remarks"],
      rows: [
        ["Commencement of Classes", "August 01, 2026", "—", "Teaching commences for Sem III, V, VII"],
        ["Mid-Semester Examinations", "October 06, 2026", "October 14, 2026", "Centralized slotting"],
        ["Annual Tech Fest: 'Innovate 2026'", "November 05, 2026", "November 07, 2026", "Inter-college events"],
        ["End-Semester Lab Practicals", "November 24, 2026", "November 30, 2026", "External examiner evaluations"],
        ["Final Theory Examinations", "December 04, 2026", "December 22, 2026", "AICTE/University standardized"]
      ]
    },
    downloads: [
      { name: "Complete Academic Calendar 2026-27 (Printable)", size: "2.1 MB", type: "PDF" },
      { name: "Institutional Gazetted Holiday List 2026", size: "340 KB", type: "PDF" }
    ],
    contactPerson: {
      name: "Dr. Kavita Kulkarni",
      role: "Academic Coordinator",
      email: "academic.calendar@apextech.edu",
      phone: "+91 1800-123-4582",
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
      email: "coe@apextech.edu",
      phone: "+91 1800-123-4583",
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
    summary: "Comprehensive four-year curriculum schemes designed in consultation with industry leaders to ensure mastery over fundamental principles and advanced domain specializations.",
    keyFeatures: [
      "Outcome-Based Education (OBE) curriculum aligned with Washington Accord",
      "Interdisciplinary Open Electives across AI, Cloud, Smart Cities, and Robotics",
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
      email: "curriculum@apextech.edu",
      phone: "+91 1800-123-4584",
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
      email: "timetable@apextech.edu",
      phone: "+91 1800-123-4585",
      office: "Academic Planning Office, Block B"
    }
  },

  alumni: {
    slug: "alumni",
    title: "Alumni Network Portal",
    category: "Networking",
    badge: "12,000+ Strong",
    description: "Connect with global alumni across tech giants, research laboratories, and entrepreneurial startups.",
    summary: "The Apex Alumni Network connects current students with over 12,000 graduates across Silicon Valley, India, Europe, and Southeast Asia for mentorship, mock interviews, and referrals.",
    keyFeatures: [
      "1-on-1 Alumni Mentorship matching program for pre-final and final year students",
      "Annual Global Alumni Meet & Regional City Chapters (Bangalore, Bay Area, London)",
      "Exclusive alumni-referred job and internship portal",
      "Apex Angel Network funding early-stage student tech startups"
    ],
    tables: {
      heading: "Distinguished Alumni in Leadership",
      columns: ["Alumnus Name", "Batch", "Current Designation", "Organization"],
      rows: [
        ["Pooja Singhal", "Class of 2015 (CSE)", "Staff Software Engineer", "Google, Mountain View"],
        ["Rahul Deshmukh", "Class of 2017 (AIML)", "Senior Research Scientist", "DeepMind, London"],
        ["Vikramaditya Roy", "Class of 2012 (ECE)", "Director of Hardware Engineering", "Qualcomm, San Diego"],
        ["Siddharth Jain", "Class of 2018 (MECH)", "Founder & CEO", "VoltMotors Electric (Tech Unicorn)"]
      ]
    },
    downloads: [
      { name: "Alumni Mentorship Application Booklet", size: "850 KB", type: "PDF" },
      { name: "Annual Alumni Directory Highlights 2025-26", size: "2.4 MB", type: "PDF" }
    ],
    contactPerson: {
      name: "Mrs. Shweta Anand",
      role: "Alumni Relations Officer",
      email: "alumni@apextech.edu",
      phone: "+91 1800-123-4586",
      office: "Alumni Affairs Centre, Alumni House"
    }
  },

  career: {
    slug: "career",
    title: "Career & Placement Cell",
    category: "Training",
    badge: "92% Placed",
    description: "Industry internships, placement preparation bootcamps, coding contests, and recruitment drives.",
    summary: "The Corporate Relations and Placement Division (CRPD) facilitates campus placements, training programs in Data Structures & System Design, and corporate guest lectures.",
    keyFeatures: [
      "Over 180+ visiting Tier-1 multinational recruiters every academic season",
      "Aptitude, soft-skills, and technical mock interview training bootcamps",
      "Campus recruitment portal for real-time drive tracking and online testing",
      "Summer internship stipend averages exceeding ₹45,000/month"
    ],
    tables: {
      heading: "Recent Placement Statistics by Branch",
      columns: ["Branch", "Placement %", "Average CTC", "Highest CTC", "Major Hiring Partners"],
      rows: [
        ["Computer Science (CSE)", "96.4%", "8.5 LPA", "45.0 LPA", "Google, Microsoft, Amazon, Adobe"],
        ["AI & Machine Learning (AIML)", "95.2%", "9.2 LPA", "48.0 LPA", "NVIDIA, OpenAI, Microsoft, Oracle"],
        ["Electronics & Comm. (ECE)", "91.0%", "7.5 LPA", "32.0 LPA", "Qualcomm, Intel, Samsung Semiconductor, Texas Instruments"],
        ["Electrical Eng. (EE)", "88.5%", "7.0 LPA", "28.0 LPA", "Schneider, ABB, Tata Power, Siemens"],
        ["Mechanical Eng. (MECH)", "87.2%", "6.8 LPA", "25.0 LPA", "Tata Motors, Mahindra, L&T, GE Aerospace"],
        ["Civil Engineering (Civil)", "85.0%", "6.5 LPA", "22.0 LPA", "L&T Construction, Afcons, Tata Projects"]
      ]
    },
    downloads: [
      { name: "Annual Placement Report 2025-26", size: "3.8 MB", type: "PDF" },
      { name: "Student Placement Policy & Code of Conduct", size: "540 KB", type: "PDF" },
      { name: "Resume Formatting & ATS Preparation Template", size: "290 KB", type: "DOCX" }
    ],
    contactPerson: {
      name: "Mr. Rajan Saxena",
      role: "Head of Corporate Relations & Placements",
      email: "placements@apextech.edu",
      phone: "+91 1800-123-4587",
      office: "Placement Complex, 2nd Floor"
    }
  },

  counseling: {
    slug: "counseling",
    title: "Counseling & Student Wellness",
    category: "Support",
    badge: "100% Confidential",
    description: "Professional psychological counseling, mental wellness workshops, and academic mentoring.",
    summary: "Our Student Wellness Center provides a safe, non-judgmental space for students to seek guidance on academic stress, emotional well-being, and personal growth.",
    keyFeatures: [
      "Licensed clinical psychologists available for private 1-on-1 counseling",
      "Stress relief workshops, mindfulness sessions, and exam anxiety seminars",
      "Peer mentoring network pairing junior students with trained senior buddies",
      "Strict confidentiality policy adhering to medical privacy standards"
    ],
    tables: {
      heading: "Wellness Services & Schedule",
      columns: ["Service", "Counselor / Specialist", "Availability", "Mode"],
      rows: [
        ["Individual Psychological Support", "Dr. Shalini Rao (PhD, Clinical Psych)", "Mon-Fri (09:00 AM - 04:00 PM)", "In-Person / Online"],
        ["Academic & Career Stress Guidance", "Prof. Aniket Bose", "Tue & Thu (02:00 PM - 05:00 PM)", "In-Person"],
        ["Mindfulness & Meditation Circle", "Wellness Guild", "Every Wednesday (05:15 PM)", "Open Air Amphitheatre"],
        ["24/7 Crisis Tele-Support", "Mental Health Helpline", "24 Hours / 7 Days", "Toll-Free Phone Helpline"]
      ]
    },
    downloads: [
      { name: "Student Mental Wellness & Stress Toolkit", size: "1.7 MB", type: "PDF" },
      { name: "Guide to Mindfulness for Engineering Students", size: "950 KB", type: "PDF" }
    ],
    contactPerson: {
      name: "Dr. Shalini Rao",
      role: "Lead Student Psychologist",
      email: "wellness@apextech.edu",
      phone: "+91 1800-123-4588",
      office: "Student Wellness Pavilion, East Wing"
    },
    importantNotice: "All sessions are strictly confidential. No records are shared with academic departments or administrative divisions."
  },

  health: {
    slug: "health",
    title: "Campus Health Services",
    category: "Medical",
    badge: "24/7 Emergency",
    description: "On-campus medical infirmary, emergency doctors, outpatient care, and pharmacy facilities.",
    summary: "The Apex Health Care Center is a fully equipped medical dispensary offering primary care, outpatient consultations, first aid, emergency stabilization, and ambulance dispatch.",
    keyFeatures: [
      "24/7 resident medical officer and nursing staff on duty",
      "Fully equipped 12-bed observation ward and automated defibrillator (AED) units",
      "Free basic medicines and primary health checkups for enrolled students",
      "Dedicated high-dependency ambulance with life support on campus standby"
    ],
    tables: {
      heading: "Specialist OPD Clinic Roster",
      columns: ["Specialty", "Attending Physician", "OPD Days & Timings", "Room No."],
      rows: [
        ["General Medicine", "Dr. Hemant Joshi (MD)", "Mon to Sat (08:00 AM - 02:00 PM)", "OPD-1"],
        ["Dentistry", "Dr. Priya Mehta (BDS)", "Mon, Wed, Fri (02:00 PM - 05:00 PM)", "Dental Suite"],
        ["Ophthalmology", "Dr. S. K. Roy (MS, Eye)", "Tuesdays (10:00 AM - 01:00 PM)", "Eye Clinic"],
        ["Orthopedics & Sports Injury", "Dr. A. N. Varma (MS)", "Thursdays (02:00 PM - 05:00 PM)", "OPD-2"]
      ]
    },
    downloads: [
      { name: "Student Health Insurance Policy Details", size: "1.5 MB", type: "PDF" },
      { name: "Emergency Medical Procedures & Do's & Don'ts", size: "780 KB", type: "PDF" }
    ],
    contactPerson: {
      name: "Dr. Hemant Joshi",
      role: "Chief Medical Officer",
      email: "health@apextech.edu",
      phone: "+91 1800-123-4589",
      office: "Campus Health Centre, Ground Floor"
    },
    importantNotice: "In case of urgent medical crises on campus, call the 24/7 Ambulance Dispatch line at +91 1800-001-9912."
  },
  "sports-facilities": {
    slug: "sports-facilities",
    title: "Sports & Athletic Facilities",
    category: "Campus Life",
    badge: "Olympic Standard",
    description: "Indoor and outdoor athletic infrastructure promoting physical wellness, competitive tournaments, and fitness training.",
    summary: "Apex Institute features an Olympic-size track, FIFA-standard football field, multi-court indoor badminton hall, gymnasium, and certified sports coaches.",
    keyFeatures: [
      "Floodlit outdoor stadium for cricket, football, and track events",
      "Indoor sports complex with 4 wooden badminton courts and table tennis arena",
      "Fully equipped fitness gymnasium with certified strength trainers",
      "Annual Inter-College Sports Championship hosting 40+ institutions"
    ],
    tables: {
      heading: "Sports Arenas & Operating Timings",
      columns: ["Facility / Arena", "Location", "Timings", "Equipment Issue"],
      rows: [
        ["Indoor Badminton Arena", "Sports Complex, Ground Floor", "06:00 AM - 09:00 PM", "Student ID Required"],
        ["Main Football & Athletic Track", "East Campus Grounds", "05:30 AM - 08:30 PM", "Open Access"],
        ["Strength & Fitness Gym", "Sports Complex, 1st Floor", "06:00 AM - 10:00 AM / 04:00 PM - 09:00 PM", "Gym Card Registration"],
        ["Basketball & Volleyball Courts", "North Hostel Quad", "06:00 AM - 08:00 PM", "Ball Issue at Sports Desk"]
      ]
    },
    downloads: [
      { name: "Sports Facility Membership Form", size: "420 KB", type: "PDF" },
      { name: "Annual Athletic Meet Rulebook", size: "1.1 MB", type: "PDF" }
    ],
    contactPerson: {
      name: "Coach Mohan Das",
      role: "Director of Physical Education & Sports",
      email: "sports@apextech.edu",
      phone: "+91 1800-123-4590",
      office: "Sports Complex, Reception Desk"
    }
  },

};