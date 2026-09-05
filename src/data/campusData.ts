export interface CampusItemDetail {
  slug: string;
  name: string;
  category: "Facility" | "Technical Club" | "Cultural Club" | "Athletic Club";
  tagline: string;
  description: string;
  highlights: string[];
  scheduleOrCapacity: {
    heading: string;
    items: { label: string; value: string }[];
  };
  coordinator: {
    name: string;
    role: string;
    email: string;
    phone: string;
  };
}

export const campusFeaturesData: Record<string, CampusItemDetail> = {
  hostel: {
    slug: "hostel",
    name: "Hostel Facilities",
    category: "Facility",
    tagline: "Comfortable, Secure & Modern Residential Blocks",
    description: "Separate on-campus residential wings for boys and girls with furnished rooms, 24/7 security, high-speed Wi-Fi, and recreational lounges.",
    highlights: [
      "Non-AC room configurations (Single, Double, Triple sharing)",
      "Round-the-clock biometric security and CCTV monitoring",
      "Common hall with continuous power backup",
      "Chilled RO purified drinking water 24/7"
    ],
    scheduleOrCapacity: {
      heading: "Capacity & Residential Stats",
      items: [
        { label: "Total Capacity", value: "1,500+ Residents" },
        { label: "Hostel Blocks", value: "3 Boys Blocks, 2 Girls Blocks" },
        { label: "Curfew Timing", value: "Boys: 09:30 PM • Girls: 06:00 PM" },
        { label: "Medical Support", value: "Government Ambulance on Standby" }
      ]
    },
    coordinator: {
      name: "Prof. R. K. Agrawal",
      role: "Chief Hostel Warden",
      email: "warden@geckishanganj.ac.in",
      phone: "+91 1800-001-9911"
    }
  },

  mess: {
    slug: "mess",
    name: "Mess & Dining Facilities",
    category: "Facility",
    tagline: "Hygienic, Nutritious & Multi-Cuisine Meal Service",
    description: "Four spacious dining halls serving balanced vegetarian and non-vegetarian options prepared under strict food safety and nutritional standards.",
    highlights: [
      "FSSAI certified central kitchen with automated chapati and steaming units",
      "Nutrient-dense weekly rotating menu designed by dietary consultants",
      "Special festive banquets and evening snack cafeterias",
      "Pure RO drinking water dispensers throughout dining halls"
    ],
    scheduleOrCapacity: {
      heading: "Meal Timings & Dining Hours",
      items: [
        { label: "Breakfast", value: "07:30 AM - 09:15 AM" },
        { label: "Lunch", value: "12:30 PM - 02:15 PM" },
        { label: "Evening Tea & Snacks", value: "05:00 PM - 06:15 PM" },
        { label: "Dinner", value: "07:45 PM - 09:30 PM" }
      ]
    },
    coordinator: {
      name: "Mr. Satish Verma",
      role: "Mess Committee Supervisor",
      email: "mess@geckishanganj.ac.in",
      phone: "+91 1800-001-9911"
    }
  },

  "eyantra-club": {
    slug: "eyantra-club",
    name: "e-Yantra Robotics Club",
    category: "Technical Club",
    tagline: "Embedded Systems, IoT & Autonomous Robotics Lab",
    description: "An initiative supporting hands-on robotics engineering, micro-controller programming (ROS, Arduino, STM32), and national robotics competitions.",
    highlights: [
      "Dedicated hardware maker lab equipped with 3D printers and PCB milling machines",
      "Annual participation in IIT Bombay e-Yantra Robotics Challenge",
      "Workshops on ROS2, Computer Vision with OpenCV, and Drone technology",
      "Open hardware component lending library for student innovators"
    ],
    scheduleOrCapacity: {
      heading: "Club Overview & Hack Nights",
      items: [
        { label: "Active Members", value: "120+ Engineers" },
        { label: "Weekly Hack Night", value: "Every Friday (05:30 PM - 08:30 PM)" },
        { label: "Lab Location", value: "Robotics Block, Lab R-204" },
        { label: "National Awards", value: "1st Place e-Yantra Finals" }
      ]
    },
    coordinator: {
      name: "Dr. Arvind Joshi",
      role: "Faculty In-Charge (ECE/Robotics)",
      email: "eyantra@geckishanganj.ac.in",
      phone: "+91 1800-001-9911"
    }
  },

  "music-cultural-club": {
    slug: "music-cultural-club",
    name: "Music & Cultural Club",
    category: "Cultural Club",
    tagline: "Unleashing Creative Expression in Music, Dance & Theatre",
    description: "The creative heartbeat of the institute, fostering student talents across vocal music, instrumental bands, choreography, drama, and digital arts.",
    highlights: [
      "Acoustically treated band jamming studio with pro audio gear and drum kits",
      "Organizers of the flagship Annual Cultural Gala: 'Sanskriti 2026'",
      "Inter-college music band battles and street play (Nukkad Natak) society",
      "Workshops by visiting professional musicians and classical exponents"
    ],
    scheduleOrCapacity: {
      heading: "Activity & Rehearsal Schedule",
      items: [
        { label: "Active Performers", value: "180+ Artists" },
        { label: "Jamming Sessions", value: "Tuesday & Thursday (05:00 PM - 07:30 PM)" },
        { label: "Studio Location", value: "Student Activity Center, Studio 3" },
        { label: "Annual Fest", value: "'Sanskriti' (Held every February)" }
      ]
    },
    coordinator: {
      name: "Prof. Neha Sen",
      role: "Cultural Affairs Convener",
      email: "cultural@geckishanganj.ac.in",
      phone: "+91 1800-001-9911"
    }
  },

  "sports-club": {
    slug: "sports-club",
    name: "GEC Sports Society",
    category: "Athletic Club",
    tagline: "Fostering Discipline, Athleticism & Team Spirit",
    description: "Coordinates college sports teams across cricket, football, basketball, badminton, chess, and track & field for university-level championships.",
    highlights: [
      "Year-round athletic coaching camps with certified sports instructors",
      "Organizes the Annual Inter-Branch Sports Tournament ('Umang Champions Trophy')",
      "Fitness endurance conditioning and diet guidance for student athletes",
      "College team sponsorship for All-India Inter-University Tournaments"
    ],
    scheduleOrCapacity: {
      heading: "Athletic Roster & Practice Schedule",
      items: [
        { label: "Varsity Athletes", value: "220+ Players" },
        { label: "Team Practice", value: "Daily (06:00 AM - 08:00 AM & 05:00 PM - 07:00 PM)" },
        { label: "Home Ground", value: "Main Campus Stadium & Sports Ground" },
        { label: "Championships", value: "University Gold Champions (Football & Cricket)" }
      ]
    },
    coordinator: {
      name: "Coach Mohan Das",
      role: "Head Sports Coach",
      email: "sports@geckishanganj.ac.in",
      phone: "+91 1800-001-9911"
    }
  },

  "codex-club": {
    slug: "codex-club",
    name: "Codex Coding & Developers Club",
    category: "Technical Club",
    tagline: "Competitive Programming, Web/App Dev & Open-Source Society",
    description: "A student-run coding collective promoting algorithm mastery, LeetCode / Codeforces contests, open-source hackathons, and software engineering prep.",
    highlights: [
      "Weekly algorithmic coding contests with peer editorial breakdowns",
      "Full-stack Web & Mobile application development bootcamps",
      "Annual 36-hour National Hackathon ('HackGEC') with awards and mentorship",
      "Direct guidance for Google Summer of Code (GSoC) and open-source contributions"
    ],
    scheduleOrCapacity: {
      heading: "Club Metrics & Contest Schedule",
      items: [
        { label: "Active Coders", value: "350+ Members" },
        { label: "Weekly Contest", value: "Every Saturday (08:00 PM - 10:30 PM)" },
        { label: "Meeting Hub", value: "Central Computing Block, Lab CC-101" },
        { label: "GSoC Selections", value: "14 Students Selected in 2025-2026" }
      ]
    },
    coordinator: {
      name: "Dr. Ramesh Kumar",
      role: "Faculty Mentor (CSE/IT)",
      email: "codex@geckishanganj.ac.in",
      phone: "+91 1800-001-9911"
    }
  }
};