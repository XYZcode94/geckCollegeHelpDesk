export interface FacultyMember {
  name: string;
  role: string;
  qualification: string;
  specialization: string;
  email: string;
  phone?: string;
  image?: string;
}

export interface SemesterCurriculum {
  semester: string;
  courses: {
    code: string;
    title: string;
    credits: number;
    type: "Theory" | "Practical" | "Elective";
  }[];
}

export interface Department {
  id: string;
  slug: string;
  name: string;
  code: string;
  tagline: string;
  overview: string;
  intakeCapacity: number;
  establishedYear: number;
  hodName: string;
  labs: string[];
  faculty: FacultyMember[];
  curriculum: SemesterCurriculum[];
}

export const DEPARTMENTS: Record<string, Department> = {
  cse: {
    id: "cse",
    slug: "cse",
    name: "Computer Science & Engineering",
    code: "CSE",
    tagline: "Pioneering algorithms, network protocols, computer vision, and software engineering.",
    establishedYear: 2019,
    intakeCapacity: 60,
    hodName: "Dr. Neeraj Kumar",
    overview:
      "The Department of Computer Science & Engineering provides rigorous technical education focused on core computer science disciplines, advanced algorithms, networking, software engineering, and machine learning.",
    labs: [
      "Advanced Computing & Programming Lab",
      "Computer Networks & Protocols Lab",
      "Machine Learning & Computer Vision Suite",
      "Software Engineering & Systems Lab",
    ],
    faculty: [
      {
        name: "Dr. Neeraj Kumar",
        role: "Associate Professor",
        qualification: "Ph.D. (CSE)",
        specialization: "Computer Science & Engineering",
        email: "geckishanganj@gmail.com",
        phone: "9905832111",
      },
      {
        name: "Dr. Niraj Kumar",
        role: "Assistant Professor",
        qualification: "Ph.D. (IIT BHU Varanasi), M.Tech (NIT Jamshedpur)",
        specialization: "Computer Vision, Biometrics, Machine Learning, Deep Learning",
        email: "nirajkumarrocks99@gmail.com",
        phone: "9473441937",
      },
      {
        name: "Prof. Lalan Kumar Ram",
        role: "Assistant Professor",
        qualification: "Ph.D. Pursuing (IIT Kharagpur), M.Tech (NIT Patna)",
        specialization: "Computer Networks, QUIC Protocol, Congestion Control, Video Streaming",
        email: "lalan.cse@gmail.com",
        phone: "7631424446",
      },
      {
        name: "Prof. Zoheb Hasan",
        role: "Assistant Professor",
        qualification: "M.Tech (CSE)",
        specialization: "Computer Science & Engineering Instruction",
        email: "zohebhasan54@gmail.com",
        phone: "9910513260",
      },
      {
        name: "Prof. Rajeev Ranjan",
        role: "Assistant Professor",
        qualification: "M.Tech (CSE)",
        specialization: "Computer Science & Engineering",
        email: "prof.rranjancse@gmail.com",
      },
      {
        name: "Prof. Ajay Kumar",
        role: "Assistant Professor",
        qualification: "M.Tech (CSE)",
        specialization: "Computer Science & Engineering",
        email: "akpoddar86@gmail.com",
      },
    ],
    curriculum: [
      {
        semester: "Semester III",
        courses: [
          { code: "CS301", title: "Data Structures & Algorithms", credits: 4, type: "Theory" },
          { code: "CS302", title: "Computer Organization & Architecture", credits: 4, type: "Theory" },
          { code: "CS303", title: "Discrete Mathematical Structures", credits: 3, type: "Theory" },
          { code: "CS304P", title: "Algorithms Implementation Lab", credits: 2, type: "Practical" },
        ],
      },
      {
        semester: "Semester IV",
        courses: [
          { code: "CS401", title: "Database Management Systems", credits: 4, type: "Theory" },
          { code: "CS402", title: "Operating Systems & Kernel Design", credits: 4, type: "Theory" },
          { code: "CS403", title: "Theory of Computation", credits: 3, type: "Theory" },
          { code: "CS404P", title: "DBMS & Systems Laboratory", credits: 2, type: "Practical" },
        ],
      },
    ],
  },

  aiml: {
    id: "aiml",
    slug: "aiml",
    name: "Computer Science & Engineering (AI & Machine Learning)",
    code: "AIML",
    tagline: "Architecting autonomous systems, predictive intelligence, and advanced data analytics.",
    establishedYear: 2022,
    intakeCapacity: 60,
    hodName: "Dr. Neeraj Kumar (In-Charge)",
    overview:
      "An emerging specialized department at GEC Kishanganj focused on artificial intelligence paradigms, deep learning architectures, intelligent automation, and advanced data analytics.",
    labs: [
      "Artificial Intelligence & Neural Computing Lab",
      "Machine Learning & Data Science Studio",
      "Autonomous Systems & Robotics Arena",
    ],
    faculty: [
      {
        name: "Dr. Niraj Kumar",
        role: "Assistant Professor (Cross-Department)",
        qualification: "Ph.D. (IIT BHU Varanasi), M.Tech (NIT Jamshedpur)",
        specialization: "Computer Vision, Deep Learning, Biometrics & Machine Learning",
        email: "nirajkumarrocks99@gmail.com",
        phone: "9473441937",
      },
    ],
    curriculum: [
      {
        semester: "Semester III",
        courses: [
          { code: "AI301", title: "Linear Algebra & Probability for AI", credits: 4, type: "Theory" },
          { code: "AI302", title: "Foundations of Machine Learning", credits: 4, type: "Theory" },
          { code: "AI303", title: "Data Structures with Python", credits: 3, type: "Theory" },
          { code: "AI304P", title: "Python Data Science Lab", credits: 2, type: "Practical" },
        ],
      },
    ],
  },

  civil: {
    id: "civil",
    slug: "civil",
    name: "Civil Engineering",
    code: "CIVIL",
    tagline: "Constructing resilient infrastructure, sustainable transportation, and advanced hydraulic structures.",
    establishedYear: 2019,
    intakeCapacity: 60,
    hodName: "Prof. Abhishek Kumar Ravi",
    overview:
      "Established in 2019, the Department of Civil Engineering delivers quality technical education with over half a dozen specialized testing laboratories, preparing engineers for careers across industry, research, and public infrastructure.",
    labs: [
      "Structural Engineering & Concrete Testing Lab",
      "Hydraulics & Fluid Machinery Lab",
      "Transportation & Bitumen Testing Lab",
      "Geotechnical Engineering & Soil Mechanics Lab",
      "Surveying & Geomatics Lab",
      "Engineering Geology Lab",
    ],
    faculty: [
      {
        name: "Prof. Abhishek Kumar Ravi",
        role: "Assistant Professor & Head of Department (HOD)",
        qualification: "M.Tech (Civil)",
        specialization: "Civil Engineering Practice & Academic Administration",
        email: "abhishek.ce24@gmail.com",
        phone: "7004754672",
      },
      {
        name: "Prof. Niraj Kumar Nirala",
        role: "Assistant Professor",
        qualification: "M.Tech (Civil Engineering); Former Section Engineer, Indian Railways",
        specialization: "Structural Engineering, Self-compacting concrete with high volume fly ash",
        email: "niralaniraj94@gmail.com",
        phone: "8851949054",
      },
      {
        name: "Prof. Mukesh Kumar",
        role: "Assistant Professor",
        qualification: "B.E. (BIT Mesra), M.Tech (NIT Patna)",
        specialization: "Transportation Engineering, Hydrology, Soil Mechanics, E-waste modified bitumen",
        email: "mukesh5611@gmail.com",
        phone: "8210415756",
      },
      {
        name: "Prof. Md Nisar Ahmed",
        role: "Assistant Professor & Media Incharge",
        qualification: "B.Tech & M.Tech in Hydraulic Structures (ZHCET, AMU)",
        specialization: "Hydraulic Structures, Fluvial Hydraulics, Geotechnical, Gabion Stepped Weirs",
        email: "nisarzhcet@gmail.com",
      },
      {
        name: "Prof. Rajeev Ranjan",
        role: "Assistant Professor",
        qualification: "B.E. (RGPV Bhopal), M.Tech in Structural Engineering (NIT Patna)",
        specialization: "Solid Mechanics, Structural Analysis, Ultra High Performance Concrete using SCMs",
        email: "ranjanrajeev469@gmail.com",
        phone: "8305230390",
      },
      {
        name: "Prof. Biveka Basu",
        role: "Assistant Professor",
        qualification: "M.Sc. Tech in Applied Geology (IIT ISM Dhanbad), NET (CSIR-3x)",
        specialization: "Applied Geology, Engineering Geology, Geological Sciences",
        email: "bbiveka@gmail.com",
        phone: "9122086990",
      },
    ],
    curriculum: [
      {
        semester: "Semester III",
        courses: [
          { code: "CE301", title: "Mechanics of Fluids & Hydraulics", credits: 4, type: "Theory" },
          { code: "CE302", title: "Surveying & Geomatics", credits: 4, type: "Theory" },
          { code: "CE303", title: "Building Materials & Construction", credits: 3, type: "Theory" },
          { code: "CE304P", title: "Field Surveying Lab", credits: 2, type: "Practical" },
        ],
      },
    ],
  },

  mech: {
    id: "mech",
    slug: "mech",
    name: "Mechanical Engineering",
    code: "MECH",
    tagline: "Innovating precision manufacturing, thermal fluid sciences, and machine design.",
    establishedYear: 2019,
    intakeCapacity: 60,
    hodName: "Prof. Vikash Kumar",
    overview:
      "The Department of Mechanical Engineering produces innovative engineers and researchers through rigorous technical instruction, updated laboratories, and technical exposure spanning design, thermal sciences, and additive manufacturing.",
    labs: [
      "Machine Design & Kinematics Lab",
      "Manufacturing Engineering & Central Workshop",
      "Thermal Engineering & Applied Thermodynamics Lab",
      "Non-Conventional Machining & CAD Suite",
    ],
    faculty: [
      {
        name: "Prof. Vikash Kumar",
        role: "Assistant Professor, Head of Department (HOD) & Registrar",
        qualification: "Assistant Professor in Mechanical Engineering",
        specialization: "Academic Administration & Mechanical Engineering",
        email: "vikash07332@gmail.com",
        phone: "7004327169",
      },
      {
        name: "Prof. Vikash Chandra Dinkar",
        role: "Assistant Professor & Examination Controller",
        qualification: "Assistant Professor in Mechanical Engineering",
        specialization: "Examination Administration & Electrical/Mechanical Synergies",
        email: "vikashdinkarnitrkl@gmail.com",
        phone: "8340189100",
      },
      {
        name: "Prof. Md Salim Ahmad",
        role: "Assistant Professor",
        qualification: "M.Tech in Machine Design (IIT Dhanbad, 2016); Ex-NPIU TEQIP-III Faculty",
        specialization: "Thermodynamics, Applied Thermodynamics, Engineering Drawing, Machine Design",
        email: "ahmad.salim85@yahoo.com",
        phone: "9359930725",
      },
      {
        name: "Prof. Saket Saurabh",
        role: "Assistant Professor",
        qualification: "M.Tech in Manufacturing Engineering (IIT ISM Dhanbad), B.Tech (UCET VBU); Ex-JE Indian Railways",
        specialization: "Non-Conventional Machining, Additive Manufacturing, Manufacturing Engineering, TOM",
        email: "saket10291@gmail.com",
        phone: "9386202610",
      },
      {
        name: "Prof. Md. Meraj",
        role: "Assistant Professor",
        qualification: "Assistant Professor in Mechanical Engineering",
        specialization: "Mechanical Engineering Instruction",
        email: "md.meraj1221@gmail.com",
        phone: "9897965833",
      },
      {
        name: "Prof. Ravi Raushan Kumar",
        role: "Assistant Professor",
        qualification: "Assistant Professor in Mechanical Engineering",
        specialization: "Mechanical Engineering Instruction",
        email: "raviraushan315@gmail.com",
        phone: "9939115167",
      },
    ],
    curriculum: [
      {
        semester: "Semester III",
        courses: [
          { code: "ME301", title: "Engineering Thermodynamics", credits: 4, type: "Theory" },
          { code: "ME302", title: "Mechanics of Solids", credits: 4, type: "Theory" },
          { code: "ME303", title: "Material Science & Metallurgy", credits: 3, type: "Theory" },
          { code: "ME304P", title: "Material Testing Lab", credits: 2, type: "Practical" },
        ],
      },
    ],
  },

  ee: {
    id: "ee",
    slug: "ee",
    name: "Electrical Engineering",
    code: "EE",
    tagline: "Advancing smart grid integration, power electronics, electric drives, and renewable systems.",
    establishedYear: 2019,
    intakeCapacity: 60,
    hodName: "Prof. Vikash Chandra Dinkar",
    overview:
      "The Department of Electrical Engineering delivers education in energy systems, electric drives, grid-connected inverters, HVDC transmission, and wind energy systems, collaborating actively with power industry sectors.",
    labs: [
      "Power Electronics & Electric Drives Lab",
      "Electrical Machines & Transformers Lab",
      "Control Systems & Circuit Simulation Lab",
      "Power Systems & Renewable Energy Lab",
    ],
    faculty: [
      {
        name: "Prof. (Dr) Bhagwan Shree Ram",
        role: "Principal & Professor",
        qualification: "Professor in Electrical Engineering",
        specialization: "Institutional Administration & Electrical Engineering",
        email: "bhagwan62@yahoo.com",
        phone: "9884223981",
      },
      {
        name: "Prof. Vikash Chandra Dinkar",
        role: "Head of Department (EE) & Examination Controller",
        qualification: "Assistant Professor",
        specialization: "Electrical & Mechanical System Administration",
        email: "vikashdinkarnitrkl@gmail.com",
        phone: "8340189100",
      },
      {
        name: "Dr. Sumit Raj",
        role: "Assistant Professor",
        qualification: "Ph.D. (NIT Patna), M.Tech in Power Electronics & Drives (NIT Jamshedpur)",
        specialization: "Multilevel Inverters, Electric Vehicles, Power Electronic Converters, Renewable Energy",
        email: "sumitraj165@gmail.com",
        phone: "8981105842",
      },
      {
        name: "Prof. Kundan Kumar",
        role: "Assistant Professor",
        qualification: "M.Tech in Power Electronics & Electrical Drives (IIT ISM Dhanbad), B.Tech (NCE Chandi)",
        specialization: "Power Systems, Power Electronics, Circuit Theory, Electrical Machines, Electric Drives",
        email: "kundankrvk@gmail.com",
        phone: "9097046927",
      },
      {
        name: "Prof. Dipak Kr Singh",
        role: "Assistant Professor",
        qualification: "M.Tech (NIT Patna)",
        specialization: "Control System Engineering, HVDC Transmission System, Circuit Analysis, Machine Design",
        email: "dipaksingh27@gmail.com",
        phone: "8116222484",
      },
      {
        name: "Prof. Omprakash Kumar",
        role: "Assistant Professor",
        qualification: "M.Tech in Power Electronics & Electrical Drives (IIT ISM Dhanbad), B.Tech (CUSAT)",
        specialization: "Renewable Energy (DFIG Wind Systems), Signals & Systems, DSP, Network Theory, Control",
        email: "apdrii21@gmail.com",
        phone: "8113037908",
      },
      {
        name: "Prof. Manita Kumari",
        role: "Assistant Professor",
        qualification: "Assistant Professor in Electrical Engineering",
        specialization: "Electrical Engineering Instruction",
        email: "manitakumari202@gmail.com",
        phone: "8126030695",
      },
      {
        name: "Prof. Md Baber Alam",
        role: "Assistant Professor",
        qualification: "Assistant Professor in Electrical Engineering",
        specialization: "Electrical Engineering Instruction",
        email: "alambaber@gmail.com",
      },
    ],
    curriculum: [
      {
        semester: "Semester III",
        courses: [
          { code: "EE301", title: "Circuit Theory & Network Analysis", credits: 4, type: "Theory" },
          { code: "EE302", title: "Electrical Machines - I", credits: 4, type: "Theory" },
          { code: "EE303", title: "Electromagnetic Field Theory", credits: 3, type: "Theory" },
          { code: "EE304P", title: "Electrical Machines Laboratory - I", credits: 2, type: "Practical" },
        ],
      },
    ],
  },

  ece: {
    id: "ece",
    slug: "ece",
    name: "Electronics & Communication Engineering",
    code: "ECE",
    tagline: "Bridging semiconductor devices, optical communication, signal processing, and IoT systems.",
    establishedYear: 2019,
    intakeCapacity: 60,
    hodName: "Dr. Vikas Kumar",
    overview:
      "Equips engineers with competencies across analog and digital communication, semiconductor physics, optical fiber networks, and microwave chirp systems, actively conducting national outreach programs like PAHAL.",
    labs: [
      "Semiconductor & Nanoelectronics Simulation Lab",
      "Optical Communication & Photonics Lab",
      "Analog & Digital Communication Engineering Lab",
      "Signal Processing & Embedded Systems Lab",
    ],
    faculty: [
      {
        name: "Dr. Vikas Kumar",
        role: "Assistant Professor, Nodal Officer (PAHAL & BSCC), Sports In-charge",
        qualification: "Ph.D. (NIT Silchar), M.Tech (NIT Silchar), B.Tech (Assam University)",
        specialization: "SOI VSTB FETs, Nanoelectronics, Radiation Resilience, TCAD Simulations",
        email: "vikas88226@gmail.com",
        phone: "8969334170",
      },
      {
        name: "Prof. Deepak Kumar",
        role: "Assistant Professor",
        qualification: "Ph.D. Pursuing (IIT Patna), M.Tech (IIT ISM Dhanbad)",
        specialization: "Speech Signal Processing with ML/DL, Microwave Chirp Signal Generation (Patent Holder)",
        email: "deepak.purnia@gmail.com",
        phone: "7250898068",
      },
      {
        name: "Prof. Deva Nand Patel",
        role: "Assistant Professor",
        qualification: "M.Tech (IIT BHU Varanasi), B.Tech (BIET Jhansi)",
        specialization: "Optical Communication & Photonics, Control Systems, Signals & Systems",
        email: "devanandnssbp@gmail.com",
        phone: "9170124920",
      },
      {
        name: "Prof. Ozair Ahmad",
        role: "Assistant Professor",
        qualification: "M.Tech (IIT ISM Dhanbad)",
        specialization: "Electronics & Communication Engineering",
        email: "OZAIR0590@GMAIL.COM",
        phone: "7992280671",
      },
      {
        name: "Prof. Karishma Parween",
        role: "Assistant Professor",
        qualification: "Assistant Professor in ECE",
        specialization: "Electronics & Communication Engineering",
        email: "kparween67@gmail.com",
        phone: "6205042150",
      },
      {
        name: "Prof. Rigvendra Kumar Vardhan",
        role: "Assistant Professor",
        qualification: "Assistant Professor in ECE",
        specialization: "Electronics & Communication Engineering",
        email: "rigvendra09.dstte@bihar.gov.in",
      },
    ],
    curriculum: [
      {
        semester: "Semester III",
        courses: [
          { code: "EC301", title: "Analog Circuits & Signals", credits: 4, type: "Theory" },
          { code: "EC302", title: "Digital Logic Design", credits: 4, type: "Theory" },
          { code: "EC303", title: "Electronic Devices & Circuits", credits: 3, type: "Theory" },
          { code: "EC304P", title: "Electronics Circuits Lab", credits: 2, type: "Practical" },
        ],
      },
    ],
  },

  bsh: {
    id: "bsh",
    slug: "bsh",
    name: "Basic Sciences & Humanities",
    code: "BSH",
    tagline: "Foundational pillars of applied physics, chemical sciences, mathematics, and critical inquiry.",
    establishedYear: 2019,
    intakeCapacity: 0,
    hodName: "Dr. Sandeep Agarwal",
    overview:
      "The Department of Basic Sciences and Humanities serves as the foundational academic pillar for engineering disciplines at GEC Kishanganj, providing intellectual foundations in applied sciences, mathematics, professional ethics, and technical writing.",
    labs: [
      "Applied Physics & Material Science Lab",
      "Engineering Chemistry & Chemical Analysis Lab",
      "Language & Technical Communication Lab",
    ],
    faculty: [
      {
        name: "Dr. Sandeep Agarwal",
        role: "Assistant Professor, TPO Coordinator & Spoken Tutorial Coordinator",
        qualification: "Ph.D. (Physics, S.N. Bose National Centre / Univ. of Calcutta), M.Sc. (Univ. of North Bengal)",
        specialization: "Thin Films, Magnetism, Shape Memory Alloys, Nano Science, Spin Valves",
        email: "sandeepxag@yahoo.co.in",
        phone: "8910601982",
      },
      {
        name: "Dr. Shachi Ranjan Kumar",
        role: "Assistant Professor",
        qualification: "Ph.D., M.Sc. (Mathematics), B.Ed.",
        specialization: "Celestial Mechanics, Restricted Three-Body Problems, Operational Research, Fuzzy Sets",
        email: "s.ranjan462@gmail.com",
        phone: "8294541987",
      },
      {
        name: "Prof. Nilay Das",
        role: "Assistant Professor",
        qualification: "M.Sc. (Chemistry, IIT Kanpur)",
        specialization: "Organic Chemistry, Chemical Sciences",
        email: "nilay00061@gmail.com",
        phone: "9102444066",
      },
      {
        name: "Dr. Md Ataur Rahman",
        role: "Assistant Professor",
        qualification: "Ph.D. (Mathematics, S.K.M. Univ.), M.Sc. & B.Sc. (T.M. Bhagalpur Univ.)",
        specialization: "Applied Mathematics, Space Dynamics, Sitnikov Restricted Three-Body Problem",
        email: "mdarahmanphd@gmail.com",
        phone: "909703356",
      },
      {
        name: "Dr. Minal Vijay",
        role: "Assistant Professor",
        qualification: "Ph.D.",
        specialization: "Basic Sciences & Humanities",
        email: "munalvijay281172@gmail.com",
        phone: "7463870013",
      },
    ],
    curriculum: [
      {
        semester: "Semester I & II",
        courses: [
          { code: "BS101", title: "Engineering Physics", credits: 4, type: "Theory" },
          { code: "BS102", title: "Engineering Chemistry", credits: 4, type: "Theory" },
          { code: "BS103", title: "Mathematics - I (Calculus & Linear Algebra)", credits: 4, type: "Theory" },
          { code: "BS104P", title: "Physics & Chemistry Laboratory", credits: 2, type: "Practical" },
        ],
      },
    ],
  },
};