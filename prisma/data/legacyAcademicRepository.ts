export interface LegacyAcademicDocument {
  id: string;
  code: string;
  title: string;
  branch: "CSE" | "AIML" | "ECE" | "EE" | "MECH" | "CIVIL";
  semester: number;
  year: number;
  type: "syllabus" | "pyq" | "midsem";
  downloadUrl: string;
  fileSize: string;
}

export const LEGACY_ACADEMIC_DOCUMENTS: LegacyAcademicDocument[] = [
  { id: "cse-1", code: "PCC-CS301", title: "Data Structures & Algorithms", branch: "CSE", semester: 3, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.4 MB" },
  { id: "cse-2", code: "PCC-CS301-M", title: "Data Structures Mid-Sem Examination", branch: "CSE", semester: 3, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "540 KB" },
  { id: "cse-3", code: "BEU-CS-S3", title: "Complete BEU 3rd Sem CSE Scheme & Syllabus", branch: "CSE", semester: 3, year: 2026, type: "syllabus", downloadUrl: "/documents/sample-syllabus.pdf", fileSize: "820 KB" },
  { id: "cse-4", code: "PCC-CS401", title: "Discrete Mathematics & Graph Theory", branch: "CSE", semester: 4, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.2 MB" },
  { id: "cse-5", code: "PCC-CS402", title: "Computer Organization & Architecture", branch: "CSE", semester: 4, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.6 MB" },
  { id: "cse-6", code: "PCC-CS501", title: "Database Management Systems (DBMS)", branch: "CSE", semester: 5, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.8 MB" },
  { id: "cse-7", code: "PCC-CS502", title: "Formal Language & Automata Theory (FLAT)", branch: "CSE", semester: 5, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.3 MB" },
  { id: "cse-8", code: "PCC-CS503", title: "Operating Systems (OS)", branch: "CSE", semester: 5, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "620 KB" },
  { id: "cse-9", code: "PCC-CS601", title: "Compiler Design & Code Optimization", branch: "CSE", semester: 6, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.5 MB" },
  { id: "cse-10", code: "PCC-CS602", title: "Computer Networks & Protocol Suite", branch: "CSE", semester: 6, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.7 MB" },
  { id: "ai-1", code: "PCC-AI301", title: "Python for Data Science & Machine Learning", branch: "AIML", semester: 3, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.1 MB" },
  { id: "ai-2", code: "BEU-AI-S3", title: "BEU 3rd Sem Artificial Intelligence & ML Syllabus", branch: "AIML", semester: 3, year: 2026, type: "syllabus", downloadUrl: "/documents/sample-syllabus.pdf", fileSize: "910 KB" },
  { id: "ai-3", code: "PCC-AI401", title: "Applied Linear Algebra & Optimization", branch: "AIML", semester: 4, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.3 MB" },
  { id: "ai-4", code: "PCC-AI501", title: "Machine Learning Core Foundations", branch: "AIML", semester: 5, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "2.1 MB" },
  { id: "ai-5", code: "PCC-AI502", title: "Natural Language Processing (NLP)", branch: "AIML", semester: 5, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "590 KB" },
  { id: "ce-1", code: "PCC-CE301", title: "Surveying & Geomatics Engineering", branch: "CIVIL", semester: 3, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.4 MB" },
  { id: "ce-2", code: "PCC-CE401", title: "Fluid Mechanics & Open Channel Hydraulics", branch: "CIVIL", semester: 4, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.8 MB" },
  { id: "ce-3", code: "PCC-CE501", title: "Design of Reinforced Concrete Structures (RCC)", branch: "CIVIL", semester: 5, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "2.2 MB" },
  { id: "ce-4", code: "PCC-CE502", title: "Geotechnical Engineering & Soil Mechanics", branch: "CIVIL", semester: 5, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "680 KB" },
  { id: "ce-5", code: "BEU-CE-S5", title: "BEU 5th Sem Civil Engineering Curriculum Syllabus", branch: "CIVIL", semester: 5, year: 2026, type: "syllabus", downloadUrl: "/documents/sample-syllabus.pdf", fileSize: "840 KB" },
  { id: "me-1", code: "PCC-ME301", title: "Thermodynamics & Heat Transfer Fundamentals", branch: "MECH", semester: 3, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.5 MB" },
  { id: "me-2", code: "PCC-ME401", title: "Fluid Mechanics & Hydraulic Machinery", branch: "MECH", semester: 4, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.7 MB" },
  { id: "me-3", code: "PCC-ME501", title: "Heat Transfer Operations", branch: "MECH", semester: 5, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.9 MB" },
  { id: "me-4", code: "PCC-ME502", title: "Design of Machine Elements (DME-I)", branch: "MECH", semester: 5, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "720 KB" },
  { id: "ee-1", code: "PCC-EE301", title: "Electric Circuit Analysis & Synthesis", branch: "EE", semester: 3, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.3 MB" },
  { id: "ee-2", code: "PCC-EE401", title: "Electrical Machines - I", branch: "EE", semester: 4, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.6 MB" },
  { id: "ee-3", code: "PCC-EE501", title: "Power Systems - I Transmission & Distribution", branch: "EE", semester: 5, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "2.0 MB" },
  { id: "ee-4", code: "PCC-EE502", title: "Control Systems Engineering", branch: "EE", semester: 5, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "610 KB" },
  { id: "ec-1", code: "PCC-EC301", title: "Electronic Devices & Semiconductor Physics", branch: "ECE", semester: 3, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.4 MB" },
  { id: "ec-2", code: "PCC-EC401", title: "Analog Circuits & Linear Integrated ICs", branch: "ECE", semester: 4, year: 2024, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.7 MB" },
  { id: "ec-3", code: "PCC-EC501", title: "Digital Signal Processing (DSP)", branch: "ECE", semester: 5, year: 2025, type: "pyq", downloadUrl: "/documents/sample-pyq.pdf", fileSize: "1.8 MB" },
  { id: "ec-4", code: "PCC-EC502", title: "Electromagnetic Waves & Radiating Systems", branch: "ECE", semester: 5, year: 2025, type: "midsem", downloadUrl: "/documents/sample-midsem.pdf", fileSize: "640 KB" },
];
