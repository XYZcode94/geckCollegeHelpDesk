import type { SportsSocietyContent } from "@/lib/sports-society";

export const SPORTS_SOCIETY_DEFAULTS: SportsSocietyContent = {
  eyebrow: "Athletic Excellence & House Championship",
  title: "GEC Kishanganj Sports Houses & Teams",
  description:
    "Official records for the four inter-house squads, victory archives (2023–2025), certified member rosters, and college representation teams.",
  championshipCupLabel: "Annual Umang Champions Cup",
  houseSectionTitle: "Select House Roster & History",
  houseCountLabel: "4 Inter-House Squads",
  historyTitle: "Annual Championship History (2023 – 2025)",
  sportsSectionTitle: "Offered Sports Facilities & Equipment",
  varsitySectionTitle: "Varsity Representation Teams",
  varsityDescription:
    "Official college squads competing at University & All-India inter-collegiate events",
  varsityRosterLabel: "2026–2027 Varsity Roster",
  varsityTeamBadgeLabel: "Varsity XI",
  houses: [
    {
      id: "phoenix-red",
      name: "Red House (Phoenix)",
      color: "red",
      motto: "Rise Through Fire & Valour",
      rosterPdfUrl: "/documents/sports/roster-red-house.pdf",
      galleryRedirectUrl: "/gallery?category=sports-red-house",
      championshipHistory: [
        { year: "2025", titles: ["Inter-Branch Football Trophy", "Men's 4x100m Relay"], points: 145 },
        { year: "2024", titles: ["Umang Inter-House Cricket Cup"], points: 120 },
        { year: "2023", titles: ["Athletics Track Champions"], points: 110 },
      ],
    },
    {
      id: "ocean-blue",
      name: "Blue House (Titans)",
      color: "blue",
      motto: "Unstoppable as the Tide",
      rosterPdfUrl: "/documents/sports/roster-blue-house.pdf",
      galleryRedirectUrl: "/gallery?category=sports-blue-house",
      championshipHistory: [
        { year: "2025", titles: ["Table Tennis Championship"], points: 130 },
        { year: "2024", titles: ["Overall Umang Sports Gala Champions", "Volleyball Shield"], points: 160 },
        { year: "2023", titles: ["Badminton Doubles Gold"], points: 105 },
      ],
    },
    {
      id: "emerald-green",
      name: "Green House (Spartans)",
      color: "green",
      motto: "Strength, Honor & Persistence",
      rosterPdfUrl: "/documents/sports/roster-green-house.pdf",
      galleryRedirectUrl: "/gallery?category=sports-green-house",
      championshipHistory: [
        { year: "2025", titles: ["Chess Inter-Branch Gold", "Shotput Champions"], points: 125 },
        { year: "2024", titles: ["Basketball Invitational Trophy"], points: 115 },
        { year: "2023", titles: ["Football Runners-Up"], points: 95 },
      ],
    },
    {
      id: "solar-yellow",
      name: "Yellow House (Falcons)",
      color: "yellow",
      motto: "Speed, Precision & Glory",
      rosterPdfUrl: "/documents/sports/roster-yellow-house.pdf",
      galleryRedirectUrl: "/gallery?category=sports-yellow-house",
      championshipHistory: [
        { year: "2025", titles: ["Badminton Singles Championship"], points: 110 },
        { year: "2024", titles: ["Sprint 100m & 200m Gold"], points: 135 },
        { year: "2023", titles: ["Overall Umang Champions 2023"], points: 150 },
      ],
    },
  ],
  availableSports: [
    "Cricket",
    "Football",
    "Volleyball",
    "Basketball",
    "Badminton",
    "Table Tennis",
    "Chess",
    "Athletics (Track & Field)",
  ],
  varsityTeams: [
    {
      id: "football-varsity-team",
      sport: "Football Varsity Team",
      captain: "Rajesh Ranjan",
      coach: "Coach S. K. Verma",
      achievements: "Inter-University Zonal Gold 2024",
    },
    {
      id: "cricket-varsity-xi",
      sport: "Cricket Varsity XI",
      captain: "Aman Deep",
      coach: "Prof. Vikas Kumar",
      achievements: "State Technical Collegiate Trophy Semi-Finalists",
    },
    {
      id: "badminton-squad",
      sport: "Badminton Squad",
      captain: "Shalini Priya",
      coach: "Coach Anjali Roy",
      achievements: "University Doubles Runners-Up",
    },
    {
      id: "varsity-athletics-team",
      sport: "Varsity Athletics Team",
      captain: "Vikram Kumar",
      coach: "Coach S. K. Verma",
      achievements: "3 Gold Medals (100m, 400m, Long Jump)",
    },
  ],
};

export const SPORTS_SOCIETY_PAGE_ID = "default";
