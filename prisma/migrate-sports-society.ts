import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { SPORTS_SOCIETY_DEFAULTS, SPORTS_SOCIETY_PAGE_ID } from "../src/data/sportsSocietyDefaults";

const prisma = new PrismaClient();

async function main() {
  const imported = await prisma.$transaction(async (tx) => {
    const existing = await tx.sportsSocietyPage.findUnique({
      where: { id: SPORTS_SOCIETY_PAGE_ID },
      select: { id: true },
    });
    if (existing) return false;

    await tx.sportsSocietyPage.create({
      data: {
        id: SPORTS_SOCIETY_PAGE_ID,
        eyebrow: SPORTS_SOCIETY_DEFAULTS.eyebrow,
        title: SPORTS_SOCIETY_DEFAULTS.title,
        description: SPORTS_SOCIETY_DEFAULTS.description,
        championshipCupLabel: SPORTS_SOCIETY_DEFAULTS.championshipCupLabel,
        houseSectionTitle: SPORTS_SOCIETY_DEFAULTS.houseSectionTitle,
        houseCountLabel: SPORTS_SOCIETY_DEFAULTS.houseCountLabel,
        historyTitle: SPORTS_SOCIETY_DEFAULTS.historyTitle,
        sportsSectionTitle: SPORTS_SOCIETY_DEFAULTS.sportsSectionTitle,
        varsitySectionTitle: SPORTS_SOCIETY_DEFAULTS.varsitySectionTitle,
        varsityDescription: SPORTS_SOCIETY_DEFAULTS.varsityDescription,
        varsityRosterLabel: SPORTS_SOCIETY_DEFAULTS.varsityRosterLabel,
        varsityTeamBadgeLabel: SPORTS_SOCIETY_DEFAULTS.varsityTeamBadgeLabel,
        houses: {
          create: SPORTS_SOCIETY_DEFAULTS.houses.map((house, sortOrder) => ({
            id: house.id,
            name: house.name,
            colorName: house.color,
            motto: house.motto,
            rosterPdfUrl: house.rosterPdfUrl,
            galleryRedirectUrl: house.galleryRedirectUrl,
            sortOrder,
            championshipHistory: {
              create: house.championshipHistory.map((record, historyOrder) => ({
                year: record.year,
                titles: record.titles,
                points: record.points,
                sortOrder: historyOrder,
              })),
            },
          })),
        },
        sports: {
          create: SPORTS_SOCIETY_DEFAULTS.availableSports.map((name, sortOrder) => ({
            name,
            sortOrder,
          })),
        },
        varsityTeams: {
          create: SPORTS_SOCIETY_DEFAULTS.varsityTeams.map((team, sortOrder) => ({
            ...team,
            sortOrder,
          })),
        },
      },
    });
    return true;
  }, { maxWait: 10_000, timeout: 30_000 });

  const page = await prisma.sportsSocietyPage.findUnique({
    where: { id: SPORTS_SOCIETY_PAGE_ID },
    include: {
      houses: { include: { championshipHistory: true } },
      sports: true,
      varsityTeams: true,
    },
  });

  if (!page) throw new Error("Sports society page record was not created.");
  if (imported && (
    page.houses.length !== SPORTS_SOCIETY_DEFAULTS.houses.length ||
    page.sports.length !== SPORTS_SOCIETY_DEFAULTS.availableSports.length ||
    page.varsityTeams.length !== SPORTS_SOCIETY_DEFAULTS.varsityTeams.length
  )) {
    throw new Error("Sports society migration verification failed; imported record counts do not match the existing page.");
  }

  console.log(
    imported
      ? `Sports society migration verified: ${page.houses.length} houses, ${page.sports.length} sports, and ${page.varsityTeams.length} varsity teams imported from the existing page.`
      : "Sports society migration verified: existing database-managed page and records preserved."
  );
}

main()
  .catch((error: unknown) => {
    console.error("Sports society migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
