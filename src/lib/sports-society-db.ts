import prisma from "@/lib/prisma";
import {
  HOUSE_COLORS,
  type SportsSocietyContent,
} from "@/lib/sports-society";

export async function getSportsSocietyContent(): Promise<SportsSocietyContent | null> {
  const page = await prisma.sportsSocietyPage.findUnique({
    where: { id: "default" },
    include: {
      houses: {
        orderBy: { sortOrder: "asc" },
        include: { championshipHistory: { orderBy: { sortOrder: "asc" } } },
      },
      sports: { orderBy: { sortOrder: "asc" } },
      varsityTeams: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!page) return null;

  const houses = page.houses.map((house) => {
    const color = HOUSE_COLORS.find((value) => value === house.colorName);
    if (!color) throw new Error(`Sports house "${house.id}" has an unsupported color.`);
    return {
      id: house.id,
      name: house.name,
      color,
      motto: house.motto,
      rosterPdfUrl: house.rosterPdfUrl,
      galleryRedirectUrl: house.galleryRedirectUrl,
      championshipHistory: house.championshipHistory.map((record) => ({
        year: record.year,
        titles: record.titles,
        points: record.points,
      })),
    };
  });

  return {
    eyebrow: page.eyebrow,
    title: page.title,
    description: page.description,
    championshipCupLabel: page.championshipCupLabel,
    houseSectionTitle: page.houseSectionTitle,
    houseCountLabel: page.houseCountLabel,
    historyTitle: page.historyTitle,
    sportsSectionTitle: page.sportsSectionTitle,
    varsitySectionTitle: page.varsitySectionTitle,
    varsityDescription: page.varsityDescription,
    varsityRosterLabel: page.varsityRosterLabel,
    varsityTeamBadgeLabel: page.varsityTeamBadgeLabel,
    houses,
    availableSports: page.sports.map(({ name }) => name),
    varsityTeams: page.varsityTeams.map(({ id, sport, captain, coach, achievements }) => ({
      id,
      sport,
      captain,
      coach,
      achievements,
    })),
  };
}
