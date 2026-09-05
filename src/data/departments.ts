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
    establishedYear: 2019,
    intakeCapacity: 60,
    hodName: "Dr. Arvind Ramesh",
    overview:
      "The Department of Computer Science & Engineering delivers comprehensive education in computer systems, software architecture, algorithm design, cloud computing, and cybersecurity under Bihar Engineering University.",
    labs: [
      "Advanced Distributed Systems Lab",
      "High-Performance Computing Lab",
      "Cybersecurity & Network Lab",
      "Open Source Innovation Suite",
    ],
    faculty: [
      {
        name: "Dr. Arvind Ramesh",
        role: "Associate Professor & HOD",
        qualification: "Ph.D., M.Tech (CSE)",
        specialization: "Distributed Systems & Cloud Orchestration",
        email: "hod.cse@geckishanganj.ac.in",
      },
      {
        name: "Prof. Priya Sundaram",
        role: "Assistant Professor",
        qualification: "M.Tech (CSE)",
        specialization: "Network Security & Cryptography",
        email: "priya.sundaram@geckishanganj.ac.in",
      },
      {
        name: "Prof. Rohan Mehta",
        role: "Assistant Professor",
        qualification: "M.Tech (IT)",
        specialization: "Operating Systems & Kernel Design",
        email: "rohan.mehta@geckishanganj.ac.in",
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
    name: "Artificial Intelligence & Machine Learning",
    code: "AIML",
    tagline: "Architecting autonomous systems, predictive models, and cognitive intelligence.",
    establishedYear: 2022,
    intakeCapacity: 60,
    hodName: "Dr. Kavita Verma",
    overview:
      "Specialized in modern machine learning paradigms, deep neural networks, computer vision, and natural language processing aligned with national industry standards.",
    labs: [
      "AI & Machine Learning Lab",
      "Computer Vision & Robotics Arena",
      "Python Data Science Studio",
      "Deep Learning Computing Suite",
    ],
    faculty: [
      {
        name: "Dr. Kavita Verma",
        role: "Associate Professor & HOD",
        qualification: "Ph.D., M.Tech (AI)",
        specialization: "Deep Learning & Applied Machine Learning",
        email: "hod.aiml@geckishanganj.ac.in",
      },
      {
        name: "Prof. Ankit Saxena",
        role: "Assistant Professor",
        qualification: "M.Tech (CSE)",
        specialization: "Reinforcement Learning & Data Analytics",
        email: "ankit.saxena@geckishanganj.ac.in",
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
  ece: {
    id: "ece",
    slug: "ece",
    name: "Electronics & Communication Engineering",
    code: "ECE",
    tagline: "Bridging embedded systems, signal synthesis, and semiconductor innovation.",
    establishedYear: 2019,
    intakeCapacity: 60,
    hodName: "Dr. Rajeshwar Nair",
    overview:
      "Focusing on VLSI design, embedded IoT architectures, wireless communication networks, and modern signal processing laboratories.",
    labs: [
      "VLSI Circuit Design Lab",
      "Embedded Systems & IoT Lab",
      "Analog & Digital Communication Lab",
      "Microprocessor & Microcontroller Lab",
    ],
    faculty: [
      {
        name: "Dr. Rajeshwar Nair",
        role: "Associate Professor & HOD",
        qualification: "Ph.D., M.Tech (ECE)",
        specialization: "VLSI Design & Semiconductor Devices",
        email: "hod.ece@geckishanganj.ac.in",
      },
      {
        name: "Prof. Arvind Joshi",
        role: "Assistant Professor",
        qualification: "M.Tech (Embedded Systems)",
        specialization: "Embedded Systems & Robotics",
        email: "arvind.joshi@geckishanganj.ac.in",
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
  ee: {
    id: "ee",
    slug: "ee",
    name: "Electrical Engineering",
    code: "EE",
    tagline: "Empowering clean energy transition, smart grid architectures, and electrical machinery.",
    establishedYear: 2019,
    intakeCapacity: 60,
    hodName: "Dr. K. L. Narayanan",
    overview:
      "Covers electrical machines, power systems engineering, renewable energy integration, power electronics, and control automation.",
    labs: [
      "Electrical Machines Lab",
      "Power Systems Simulation Lab",
      "Control Systems Engineering Lab",
      "Electrical Measurements & Instrumentation Lab",
    ],
    faculty: [
      {
        name: "Dr. K. L. Narayanan",
        role: "Associate Professor & HOD",
        qualification: "Ph.D., M.Tech (EE)",
        specialization: "Power Systems & Energy Engineering",
        email: "hod.ee@geckishanganj.ac.in",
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
  mech: {
    id: "mech",
    slug: "mech",
    name: "Mechanical Engineering",
    code: "MECH",
    tagline: "Innovating thermo-fluids, precision mechanics, and computer-aided engineering.",
    establishedYear: 2019,
    intakeCapacity: 60,
    hodName: "Dr. B. R. Patil",
    overview:
      "Focuses on thermodynamics, mechanics of solids, fluid dynamics, heat transfer, CAD/CAM design, and manufacturing technology.",
    labs: [
      "CAD/CAM Engineering Lab",
      "Thermal Engineering & IC Engines Lab",
      "Fluid Mechanics & Hydraulic Machinery Lab",
      "Central Workshop & Manufacturing Unit",
    ],
    faculty: [
      {
        name: "Dr. B. R. Patil",
        role: "Associate Professor & HOD",
        qualification: "Ph.D., M.Tech (Mechanical)",
        specialization: "Thermal Fluid Sciences & Heat Transfer",
        email: "hod.mech@geckishanganj.ac.in",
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
  civil: {
    id: "civil",
    slug: "civil",
    name: "Civil Engineering",
    code: "Civil",
    tagline: "Constructing resilient infrastructure, geotechnical systems, and transportation engineering.",
    establishedYear: 2019,
    intakeCapacity: 60,
    hodName: "Dr. S. K. Bannerjee",
    overview:
      "Emphasizes structural analysis, surveying, concrete technology, geotechnical foundation design, and environmental hydraulics.",
    labs: [
      "Structural Engineering & Concrete Lab",
      "Geotechnical & Soil Mechanics Lab",
      "Surveying & Geomatics Lab",
      "Environmental Engineering Lab",
    ],
    faculty: [
      {
        name: "Dr. S. K. Bannerjee",
        role: "Associate Professor & HOD",
        qualification: "Ph.D., M.Tech (Civil)",
        specialization: "Structural Engineering & Concrete Dynamics",
        email: "hod.civil@geckishanganj.ac.in",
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
};