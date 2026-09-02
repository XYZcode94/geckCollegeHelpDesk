export interface EventAlbum {
  id: string;          // Must match the ID in your Express backend (e.g., freshers2K24)
  title: string;
  category: string;
  cover: string;       // Google Drive cover image URL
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
    cover: "https://drive.google.com/uc?export=view&id=18UBBktdosSWHAVJixm4qqjSz4VfTHxep", // Replace with an actual Drive image ID
    date: "August 2024",
    description: "Welcoming the incoming engineering cohort with cultural performances.",
  },
  {
    id: "sportsFest2K25",
    title: "Annual Sports Fest 2025",
    category: "Sports Meet",
    cover: "https://drive.google.com/uc?export=view&id=1tDv2a3UXb33SRIS01wawsECed3mzXgqc", // Replace with an actual Drive image ID
    date: "March 2025",
    description: "Championship trophies distributed across track, football, and cricket.",
  },
];