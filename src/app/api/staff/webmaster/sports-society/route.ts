import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAuthorization } from "@/lib/authorization";
import { databaseErrorResponse } from "@/lib/database-error-response";
import { getSportsSocietyContent } from "@/lib/sports-society-db";
import { sportsSocietyContentSchema } from "@/lib/sports-society";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

function isAuthorizationError(error: unknown) {
  return error instanceof Error &&
    ["UNAUTHORIZED", "FORBIDDEN_ROLE", "FORBIDDEN_PERMISSION"].includes(error.message);
}

function authorizationResponse(error: unknown) {
  const status = error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 403;
  return NextResponse.json(
    { success: false, message: status === 401 ? "Unauthorized." : "Forbidden." },
    { status }
  );
}

export async function GET() {
  try {
    await requireAuthorization({ requiredPermissions: ["sports-society.manage"] });
    const content = await getSportsSocietyContent();
    if (!content) {
      return NextResponse.json(
        { success: false, message: "Sports society content is not initialized. Run npm run migrate:sports-society." },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: true, content });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster sports society GET error:", error);
    return databaseErrorResponse(error, "sports society");
  }
}

export async function PUT(request: Request) {
  try {
    await requireAuthorization({ requiredPermissions: ["sports-society.manage"] });
    const body = await request.json().catch(() => null);
    const parsed = sportsSocietyContentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || "Invalid sports society content." },
        { status: 400 }
      );
    }

    const content = parsed.data;
    await prisma.$transaction(async (tx) => {
      await tx.sportsSocietyPage.upsert({
        where: { id: "default" },
        create: {
          id: "default",
          eyebrow: content.eyebrow,
          title: content.title,
          description: content.description,
          championshipCupLabel: content.championshipCupLabel,
          houseSectionTitle: content.houseSectionTitle,
          houseCountLabel: content.houseCountLabel,
          historyTitle: content.historyTitle,
          sportsSectionTitle: content.sportsSectionTitle,
          varsitySectionTitle: content.varsitySectionTitle,
          varsityDescription: content.varsityDescription,
          varsityRosterLabel: content.varsityRosterLabel,
          varsityTeamBadgeLabel: content.varsityTeamBadgeLabel,
        },
        update: {
          eyebrow: content.eyebrow,
          title: content.title,
          description: content.description,
          championshipCupLabel: content.championshipCupLabel,
          houseSectionTitle: content.houseSectionTitle,
          houseCountLabel: content.houseCountLabel,
          historyTitle: content.historyTitle,
          sportsSectionTitle: content.sportsSectionTitle,
          varsitySectionTitle: content.varsitySectionTitle,
          varsityDescription: content.varsityDescription,
          varsityRosterLabel: content.varsityRosterLabel,
          varsityTeamBadgeLabel: content.varsityTeamBadgeLabel,
        },
      });

      await tx.sportsSocietyHouse.deleteMany({ where: { pageId: "default" } });
      await tx.sportsSocietySport.deleteMany({ where: { pageId: "default" } });
      await tx.sportsSocietyTeam.deleteMany({ where: { pageId: "default" } });

      await tx.sportsSocietyHouse.createMany({
        data: content.houses.map((house, sortOrder) => ({
          id: house.id,
          pageId: "default",
          name: house.name,
          colorName: house.color,
          motto: house.motto,
          rosterPdfUrl: house.rosterPdfUrl || null,
          galleryRedirectUrl: house.galleryRedirectUrl,
          sortOrder,
        })),
      });

      const historyRows = content.houses.flatMap((house) =>
        house.championshipHistory.map((record, sortOrder) => ({
          id: randomUUID(),
          houseId: house.id,
          year: record.year,
          titles: record.titles,
          points: record.points,
          sortOrder,
        }))
      );
      if (historyRows.length > 0) {
        await tx.sportsSocietyChampionship.createMany({ data: historyRows });
      }

      if (content.availableSports.length > 0) {
        await tx.sportsSocietySport.createMany({
          data: content.availableSports.map((name, sortOrder) => ({
            id: randomUUID(),
            pageId: "default",
            name,
            sortOrder,
          })),
        });
      }

      if (content.varsityTeams.length > 0) {
        await tx.sportsSocietyTeam.createMany({
          data: content.varsityTeams.map((team, sortOrder) => ({
            ...team,
            pageId: "default",
            sortOrder,
          })),
        });
      }
    });

    const updated = await getSportsSocietyContent();
    if (!updated) throw new Error("Updated sports society content could not be loaded.");
    return NextResponse.json({ success: true, content: updated });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster sports society PUT error:", error);
    return databaseErrorResponse(error, "sports society");
  }
}
