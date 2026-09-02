export interface FacultyMember {
  name: string;
  role: string;
  qualification: string;
  specialization: string;
  email: string;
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
    tagline: "Pioneering algorithms, distributed computing, and software craftsmanship.",
    establishedYear: 2004,
    intakeCapacity: 180,
    hodName: "Dr. Arvind Ramesh",
    overview:
      "The Department of Computer Science & Engineering delivers comprehensive education in computer systems, software architecture, algorithm design, cloud computing, and cybersecurity. Our students actively engage in industry collaborative projects, competitive coding hubs, and enterprise hackathons.",
    labs: [
      "Advanced Distributed Systems Lab",
      "High-Performance Computing Cluster",
      "Cybersecurity & Threat Analysis Suite",
      "Open Source Innovation Sandbox",
    ],
    faculty: [
      {
        name: "Dr. Arvind Ramesh",
        role: "Professor & Head of Department",
        qualification: "Ph.D. (IIT Delhi), M.Tech (CS)",
        specialization: "Distributed Systems & Cloud Orchestration",
        email: "hod.cse@apextech.edu",
      },
      {
        name: "Dr. Priya Sundaram",
        role: "Associate Professor",
        qualification: "Ph.D. (IISc Bangalore)",
        specialization: "Network Security & Cryptographic Protocols",
        email: "priya.sundaram@apextech.edu",
      },
      {
        name: "Prof. Rohan Mehta",
        role: "Assistant Professor",
        qualification: "M.Tech (IIT Bombay)",
        specialization: "Operating Systems & Low-Level Systems",
        email: "rohan.mehta@apextech.edu",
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
      {
        semester: "Semester V",
        courses: [
          { code: "CS501", title: "Computer Networks & Protocols", credits: 4, type: "Theory" },
          { code: "CS502", title: "Software Engineering & CI/CD", credits: 3, type: "Theory" },
          { code: "CS503E", title: "Elective: Cloud Native Architecture", credits: 3, type: "Elective" },
          { code: "CS504P", title: "Networking & DevOps Sandbox", credits: 2, type: "Practical" },
        ],
      },
    ],
  },
  aiml: {
    id: "aiml",
    slug: "aiml",
    name: "Artificial Intelligence & Machine Learning",
    code: "AIML",
    tagline: "Architecting autonomous systems, predictive models, and cognitive intelligence.",
    establishedYear: 2020,
    intakeCapacity: 120,
    hodName: "Dr. Kavita Verma",
    overview:
      "Specialized in modern machine learning paradigms, deep neural networks, computer vision, and natural language processing. The department features industry partnerships with premier AI labs to facilitate real-world project deployment.",
    labs: [
      "NVIDIA GPU Acceleration Lab",
      "Computer Vision & Robotics Arena",
      "Natural Language Processing Center",
      "Deep Learning Research Studio",
    ],
    faculty: [
      {
        name: "Dr. Kavita Verma",
        role: "Professor & Head of Department",
        qualification: "Ph.D. (IIT Madras)",
        specialization: "Deep Learning & Generative Models",
        email: "hod.aiml@apextech.edu",
      },
      {
        name: "Prof. Ankit Saxena",
        role: "Assistant Professor",
        qualification: "M.Tech (IIT Kanpur)",
        specialization: "Reinforcement Learning & Robotics",
        email: "ankit.saxena@apextech.edu",
      },
      {
        name: "Dr. Rajesh Gupta",
        role: "Associate Professor",
        qualification: "Ph.D. (IIT Roorkee)",
        specialization: "Statistical Data Science & ML Ops",
        email: "rajesh.gupta@apextech.edu",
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
      {
        semester: "Semester IV",
        courses: [
          { code: "AI401", title: "Deep Neural Architectures", credits: 4, type: "Theory" },
          { code: "AI402", title: "Computer Vision Fundamentals", credits: 3, type: "Theory" },
          { code: "AI403", title: "Big Data Processing Pipelines", credits: 3, type: "Theory" },
          { code: "AI404P", title: "TensorFlow & PyTorch Studio", credits: 2, type: "Practical" },
        ],
      },
      {
        semester: "Semester V",
        courses: [
          { code: "AI501", title: "Natural Language Processing", credits: 4, type: "Theory" },
          { code: "AI502", title: "Reinforcement Learning & Agents", credits: 3, type: "Theory" },
          { code: "AI503E", title: "Elective: Generative AI & LLMs", credits: 3, type: "Elective" },
          { code: "AI504P", title: "Applied AI Deployment Lab", credits: 2, type: "Practical" },
        ],
      },
    ],
  },
  ece: {
    id: "ece",
    slug: "ece",
    name: "Electronics & Communication Engineering",
    code: "ECE",
    tagline: "Bridging embedded systems, signal synthesis, and semiconductor innovation.",
    establishedYear: 2004,
    intakeCapacity: 120,
    hodName: "Dr. Rajeshwar Nair",
    overview:
      "Focusing on VLSI design, embedded IoT architectures, wireless communication networks, and signal processing hardware with modern semiconductor fabrication simulation software.",
    labs: [
      "Cadence VLSI Design Lab",
      "Embedded IoT & Sensor Lab",
      "Microwave & RF Simulation Suite",
      "Advanced Microprocessor Studio",
    ],
    faculty: [
      {
        name: "Dr. Rajeshwar Nair",
        role: "Professor & Head of Department",
        qualification: "Ph.D. (IIT Kharagpur)",
        specialization: "VLSI Architecture & Nanoelectronics",
        email: "hod.ece@apextech.edu",
      },
      {
        name: "Dr. Meena Iyer",
        role: "Associate Professor",
        qualification: "Ph.D. (NIT Trichy)",
        specialization: "Wireless Communication & 5G MIMO",
        email: "meena.iyer@apextech.edu",
      },
      {
        name: "Prof. Arvind Joshi",
        role: "Assistant Professor",
        qualification: "M.Tech (BITS Pilani)",
        specialization: "Embedded Firmware & RTOS",
        email: "arvind.joshi@apextech.edu",
      },
    ],
    curriculum: [
      {
        semester: "Semester III",
        courses: [
          { code: "EC301", title: "Analog Circuits & Signals", credits: 4, type: "Theory" },
          { code: "EC302", title: "Digital Logic & Switching Theory", credits: 4, type: "Theory" },
          { code: "EC303", title: "Electronic Semiconductor Devices", credits: 3, type: "Theory" },
          { code: "EC304P", title: "Hardware Synthesis Lab", credits: 2, type: "Practical" },
        ],
      },
      {
        semester: "Semester IV",
        courses: [
          { code: "EC401", title: "Microprocessors & Microcontrollers", credits: 4, type: "Theory" },
          { code: "EC402", title: "Electromagnetic Fields & Waves", credits: 4, type: "Theory" },
          { code: "EC403", title: "Analog & Digital Communication", credits: 3, type: "Theory" },
          { code: "EC404P", title: "Microcontroller Interfacing Lab", credits: 2, type: "Practical" },
        ],
      },
      {
        semester: "Semester V",
        courses: [
          { code: "EC501", title: "VLSI Design & Verilog HDL", credits: 4, type: "Theory" },
          { code: "EC502", title: "Digital Signal Processing", credits: 4, type: "Theory" },
          { code: "EC503E", title: "Elective: Embedded IoT Architectures", credits: 3, type: "Elective" },
          { code: "EC504P", title: "VLSI CAD Simulation Lab", credits: 2, type: "Practical" },
        ],
      },
    ],
  },
  ee: {
    id: "ee",
    slug: "ee",
    name: "Electrical Engineering",
    code: "EE",
    tagline: "Empowering clean energy transition, smart grid architectures, and electric mobility.",
    establishedYear: 2004,
    intakeCapacity: 90,
    hodName: "Dr. K. L. Narayanan",
    overview:
      "Covers electrical power generation, modern renewable integrations, electric vehicle drivetrains, power electronics converter systems, and high-voltage grid automation.",
    labs: [
      "Electrical Machines & Drives Lab",
      "Power Systems Simulation Suite",
      "Renewable Energy & Solar Integration Lab",
      "Control Systems & Automation Lab",
    ],
    faculty: [
      {
        name: "Dr. K. L. Narayanan",
        role: "Professor & Head of Department",
        qualification: "Ph.D. (IIT Madras)",
        specialization: "Smart Grid Integration & Power Quality",
        email: "hod.ee@apextech.edu",
      },
      {
        name: "Prof. Suresh Nair",
        role: "Associate Professor",
        qualification: "M.Tech (IIT Roorkee)",
        specialization: "Power Electronics & EV Powertrains",
        email: "suresh.nair@apextech.edu",
      },
    ],
    curriculum: [
      {
        semester: "Semester III",
        courses: [
          { code: "EE301", title: "Circuit Theory & Network Analysis", credits: 4, type: "Theory" },
          { code: "EE302", title: "Electrical Machines - I (DC Machines & Transformers)", credits: 4, type: "Theory" },
          { code: "EE303", title: "Electromagnetic Field Theory", credits: 3, type: "Theory" },
          { code: "EE304P", title: "Electrical Machines Laboratory - I", credits: 2, type: "Practical" },
        ],
      },
      {
        semester: "Semester IV",
        courses: [
          { code: "EE401", title: "Electrical Machines - II (AC Machines)", credits: 4, type: "Theory" },
          { code: "EE402", title: "Control Systems Engineering", credits: 4, type: "Theory" },
          { code: "EE403", title: "Power Generation & Economics", credits: 3, type: "Theory" },
          { code: "EE404P", title: "Control Systems Simulation Lab", credits: 2, type: "Practical" },
        ],
      },
      {
        semester: "Semester V",
        courses: [
          { code: "EE501", title: "Power Electronics & Converters", credits: 4, type: "Theory" },
          { code: "EE502", title: "Power Transmission & Distribution", credits: 4, type: "Theory" },
          { code: "EE503E", title: "Elective: Electric Vehicle Powertrains", credits: 3, type: "Elective" },
          { code: "EE504P", title: "Power Electronics Workbench Lab", credits: 2, type: "Practical" },
        ],
      },
    ],
  },
  mech: {
    id: "mech",
    slug: "mech",
    name: "Mechanical Engineering",
    code: "MECH",
    tagline: "Innovating thermo-fluids, precision robotics, and advanced manufacturing.",
    establishedYear: 2004,
    intakeCapacity: 120,
    hodName: "Dr. B. R. Patil",
    overview:
      "Focuses on thermal dynamics, CAD/CAM product design, mechatronics, fluid power machinery, and robotics automation for automotive and aerospace industries.",
    labs: [
      "CAD/CAM Solid Modeling Suite",
      "Thermal Engineering & IC Engines Lab",
      "Fluid Mechanics & Hydraulics Arena",
      "CNC Machining & Manufacturing Center",
    ],
    faculty: [
      {
        name: "Dr. B. R. Patil",
        role: "Professor & Head of Department",
        qualification: "Ph.D. (IIT Bombay)",
        specialization: "Thermal Fluid Sciences & Heat Transfer",
        email: "hod.mech@apextech.edu",
      },
      {
        name: "Dr. Manoj Tiwari",
        role: "Associate Professor",
        qualification: "Ph.D. (IIT Kanpur)",
        specialization: "Robotics & Kinematic Synthesis",
        email: "manoj.tiwari@apextech.edu",
      },
    ],
    curriculum: [
      {
        semester: "Semester III",
        courses: [
          { code: "ME301", title: "Engineering Thermodynamics", credits: 4, type: "Theory" },
          { code: "ME302", title: "Mechanics of Solids & Strength of Materials", credits: 4, type: "Theory" },
          { code: "ME303", title: "Material Science & Metallurgy", credits: 3, type: "Theory" },
          { code: "ME304P", title: "Material Testing & Strength Lab", credits: 2, type: "Practical" },
        ],
      },
      {
        semester: "Semester IV",
        courses: [
          { code: "ME401", title: "Fluid Mechanics & Hydraulic Machines", credits: 4, type: "Theory" },
          { code: "ME402", title: "Kinematics of Machinery", credits: 4, type: "Theory" },
          { code: "ME403", title: "Manufacturing Processes", credits: 3, type: "Theory" },
          { code: "ME404P", title: "Fluid Mechanics & Machine Shop Lab", credits: 2, type: "Practical" },
        ],
      },
      {
        semester: "Semester V",
        courses: [
          { code: "ME501", title: "Design of Machine Elements", credits: 4, type: "Theory" },
          { code: "ME502", title: "Heat & Mass Transfer", credits: 4, type: "Theory" },
          { code: "ME503E", title: "Elective: Robotics & Mechatronics", credits: 3, type: "Elective" },
          { code: "ME504P", title: "CAD/CAM & FEA Simulation Studio", credits: 2, type: "Practical" },
        ],
      },
    ],
  },
  civil: {
    id: "civil",
    slug: "civil",
    name: "Civil Engineering",
    code: "Civil",
    tagline: "Constructing resilient infrastructure, environmental sustainability, and smart transportation.",
    establishedYear: 2004,
    intakeCapacity: 90,
    hodName: "Dr. S. K. Bannerjee",
    overview:
      "Emphasizes structural engineering design, geotechnical foundations, concrete technology, environmental waste remediation, and GIS-based smart city infrastructure.",
    labs: [
      "Structural Testing & Concrete Lab",
      "Geotechnical & Soil Mechanics Suite",
      "Environmental Quality Testing Lab",
      "Surveying & GIS Mapping Center",
    ],
    faculty: [
      {
        name: "Dr. S. K. Bannerjee",
        role: "Professor & Head of Department",
        qualification: "Ph.D. (IIT Kharagpur)",
        specialization: "Earthquake Resistant Structural Dynamics",
        email: "hod.civil@apextech.edu",
      },
      {
        name: "Prof. Neha Sen",
        role: "Associate Professor",
        qualification: "M.Tech (IIT Delhi)",
        specialization: "Geotechnical Engineering & Foundation Analysis",
        email: "neha.sen@apextech.edu",
      },
    ],
    curriculum: [
      {
        semester: "Semester III",
        courses: [
          { code: "CE301", title: "Mechanics of Fluids & Hydraulics", credits: 4, type: "Theory" },
          { code: "CE302", title: "Surveying & Geomatics", credits: 4, type: "Theory" },
          { code: "CE303", title: "Building Materials & Construction", credits: 3, type: "Theory" },
          { code: "CE304P", title: "Advanced Field Surveying Lab", credits: 2, type: "Practical" },
        ],
      },
      {
        semester: "Semester IV",
        courses: [
          { code: "CE401", title: "Structural Analysis - I", credits: 4, type: "Theory" },
          { code: "CE402", title: "Concrete Technology", credits: 3, type: "Theory" },
          { code: "CE403", title: "Geotechnical Engineering - I", credits: 4, type: "Theory" },
          { code: "CE404P", title: "Concrete & Soil Mechanics Lab", credits: 2, type: "Practical" },
        ],
      },
      {
        semester: "Semester V",
        courses: [
          { code: "CE501", title: "Design of Reinforced Concrete Structures", credits: 4, type: "Theory" },
          { code: "CE502", title: "Environmental Engineering & Wastewater", credits: 4, type: "Theory" },
          { code: "CE503E", title: "Elective: Smart Transportation Systems", credits: 3, type: "Elective" },
          { code: "CE504P", title: "Environmental Engineering Testing Lab", credits: 2, type: "Practical" },
        ],
      },
    ],
  },
};