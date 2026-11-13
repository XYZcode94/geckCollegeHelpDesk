export interface EventAlbum {
  id: string;
  title: string;
  category: string;
  cover: string | null;
  folderId: string | null;
  date: string;
  description: string;
}

export const galleryCategories: string[] = [
  "ALL",
  "Freshers",
  "Sports Meet",
  "Cultural",
];

export const galleryAlbums: EventAlbum[] = [
  {
    id: "freshers2K24",
    title: "Freshers Party 2024",
    category: "Freshers",
    cover: null,
    folderId: null,
    date: "August 2024",
    description: "Welcoming the incoming engineering cohort with cultural performances.",
  },
  {
    id: "sportsFest2K25",
    title: "Annual Sports Fest 2025",
    category: "Sports Meet",
    cover: null,
    folderId: "1qYuXP2IaGSyjLExK5R47Ei-QGmDp0NXP",
    date: "March 2025",
    description: "Championship trophies distributed across track, football, and cricket.",
  },
];