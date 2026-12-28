import { z } from "zod";

export const HOUSE_COLORS = ["red", "blue", "green", "yellow"] as const;
export type HouseColor = (typeof HOUSE_COLORS)[number];

export interface SportsSocietyHistory {
  year: string;
  titles: string[];
  points: number;
}

export interface SportsSocietyHouse {
  id: string;
  name: string;
  color: HouseColor;
  motto: string;
  rosterPdfUrl: string | null;
  galleryRedirectUrl: string;
  championshipHistory: SportsSocietyHistory[];
}

export interface SportsSocietyTeam {
  id: string;
  sport: string;
  captain: string;
  coach: string;
  achievements: string;
}

export interface SportsSocietyContent {
  eyebrow: string;
  title: string;
  description: string;
  championshipCupLabel: string;
  houseSectionTitle: string;
  houseCountLabel: string;
  historyTitle: string;
  sportsSectionTitle: string;
  varsitySectionTitle: string;
  varsityDescription: string;
  varsityRosterLabel: string;
  varsityTeamBadgeLabel: string;
  houses: SportsSocietyHouse[];
  availableSports: string[];
  varsityTeams: SportsSocietyTeam[];
}

const safeLinkSchema = z
  .string()
  .trim()
  .max(1000)
  .refine((value) => value.startsWith("/") && !value.startsWith("//") || /^https:\/\//i.test(value), {
    message: "Links must be HTTPS URLs or safe site-relative paths.",
  });

const historySchema = z.object({
  year: z.string().trim().min(1).max(40),
  titles: z.array(z.string().trim().min(1).max(180)).max(30),
  points: z.number().int().min(0).max(100000),
});

const houseSchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
  name: z.string().trim().min(1).max(120),
  color: z.enum(HOUSE_COLORS),
  motto: z.string().trim().min(1).max(300),
  rosterPdfUrl: z.union([z.literal(""), safeLinkSchema]).nullable(),
  galleryRedirectUrl: z.union([z.literal(""), safeLinkSchema]),
  championshipHistory: z.array(historySchema).max(30),
});

const teamSchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
  sport: z.string().trim().min(1).max(120),
  captain: z.string().trim().min(1).max(120),
  coach: z.string().trim().min(1).max(120),
  achievements: z.string().trim().min(1).max(500),
});

export const sportsSocietyContentSchema = z.object({
  eyebrow: z.string().trim().min(1).max(180),
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().min(1).max(1200),
  championshipCupLabel: z.string().trim().min(1).max(180),
  houseSectionTitle: z.string().trim().min(1).max(180),
  houseCountLabel: z.string().trim().min(1).max(100),
  historyTitle: z.string().trim().min(1).max(180),
  sportsSectionTitle: z.string().trim().min(1).max(180),
  varsitySectionTitle: z.string().trim().min(1).max(180),
  varsityDescription: z.string().trim().min(1).max(500),
  varsityRosterLabel: z.string().trim().min(1).max(120),
  varsityTeamBadgeLabel: z.string().trim().min(1).max(120),
  houses: z.array(houseSchema).min(1).max(20),
  availableSports: z.array(z.string().trim().min(1).max(120)).max(100),
  varsityTeams: z.array(teamSchema).max(100),
}).superRefine((content, context) => {
  const houseIds = new Set<string>();
  const teamIds = new Set<string>();
  for (const [index, house] of content.houses.entries()) {
    if (houseIds.has(house.id)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["houses", index, "id"],
        message: "House identifiers must be unique.",
      });
    }
    houseIds.add(house.id);
    const years = house.championshipHistory.map(({ year }) => year);
    if (new Set(years).size !== years.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["houses", index, "championshipHistory"],
        message: "A house can only have one record per year.",
      });
    }
  }
  for (const [index, team] of content.varsityTeams.entries()) {
    if (teamIds.has(team.id)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["varsityTeams", index, "id"],
        message: "Varsity team identifiers must be unique.",
      });
    }
    teamIds.add(team.id);
  }
  if (new Set(content.availableSports.map((sport) => sport.toLocaleLowerCase())).size !== content.availableSports.length) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["availableSports"],
      message: "Available sports must be unique.",
    });
  }
});
