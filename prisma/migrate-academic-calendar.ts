import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { BEU_HOLIDAYS_2026 } from "../src/data/beuHolidays2026";
import { LEGACY_2026_FEATURED_EVENTS } from "../src/lib/academic-calendar";

const prisma = new PrismaClient();
const SOURCE_KEY = "legacy-apna-beu-holidays-2026";

async function main() {
  const existing = await prisma.academicCalendar.findUnique({
    where: { sourceKey: SOURCE_KEY },
    select: { id: true },
  });

  if (existing) {
    console.log("The legacy 2026 academic calendar already exists; existing records were preserved.");
    return;
  }

  const existingYear = await prisma.academicCalendar.findUnique({
    where: { calendarYear: 2026 },
    select: { id: true },
  });
  if (existingYear) {
    console.log("A calendar already exists for 2026; it was preserved and the legacy import was skipped.");
    return;
  }

  const calendar = await prisma.academicCalendar.create({
    data: {
      sourceKey: SOURCE_KEY,
      calendarYear: 2026,
      title: "List of Holidays 2026",
      sourceLabel: "Official Apna BEU 2026 Gazetted List",
      isVerified: true,
      isPublished: true,
      events: {
        create: BEU_HOLIDAYS_2026.map((holiday, index) => {
          const featured = LEGACY_2026_FEATURED_EVENTS[holiday.id];
          return {
            dateLabel: holiday.date,
            nameHindi: holiday.nameHindi,
            nameEnglish: holiday.nameEnglish,
            month: holiday.month,
            isVacation: holiday.isVacation ?? false,
            category: featured?.category ?? null,
            isFeatured: Boolean(featured),
            featuredOrder: featured?.order ?? null,
            sortOrder: index,
          };
        }),
      },
    },
    include: { events: true },
  });

  const errors: string[] = [];
  if (calendar.calendarYear !== 2026 || calendar.events.length !== BEU_HOLIDAYS_2026.length) {
    errors.push("The imported calendar year or event count does not match the legacy source.");
  }

  for (const [index, source] of BEU_HOLIDAYS_2026.entries()) {
    const event = calendar.events.find(({ sortOrder }) => sortOrder === index);
    if (
      !event ||
      event.dateLabel !== source.date ||
      event.nameHindi !== source.nameHindi ||
      event.nameEnglish !== source.nameEnglish ||
      event.month !== source.month ||
      event.isVacation !== Boolean(source.isVacation)
    ) {
      errors.push(`${source.id}: imported holiday does not match the legacy source.`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Academic calendar migration verification failed:\n${errors.join("\n")}`);
  }

  console.log(
    `Academic calendar migration verified: ${calendar.events.length} existing 2026 holiday entries imported and published.`
  );
}

main()
  .catch((error: unknown) => {
    console.error("Academic calendar migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
