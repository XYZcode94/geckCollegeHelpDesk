import assert from "node:assert/strict";
import test from "node:test";
import { SPORTS_SOCIETY_DEFAULTS } from "../src/data/sportsSocietyDefaults";
import { sportsSocietyContentSchema } from "../src/lib/sports-society";
import { ROLE_PERMISSIONS } from "../src/lib/authorization";

test("sports society defaults preserve all existing houses, histories, sports, and varsity teams", () => {
  const parsed = sportsSocietyContentSchema.safeParse(SPORTS_SOCIETY_DEFAULTS);
  assert.equal(parsed.success, true);
  assert.equal(SPORTS_SOCIETY_DEFAULTS.houses.length, 4);
  assert.equal(SPORTS_SOCIETY_DEFAULTS.houses.reduce((count, house) => count + house.championshipHistory.length, 0), 12);
  assert.equal(SPORTS_SOCIETY_DEFAULTS.availableSports.length, 8);
  assert.equal(SPORTS_SOCIETY_DEFAULTS.varsityTeams.length, 4);
});

test("sports society validation rejects unsafe links and duplicate house IDs or years", () => {
  const duplicateHouseIds = {
    ...SPORTS_SOCIETY_DEFAULTS,
    houses: [
      SPORTS_SOCIETY_DEFAULTS.houses[0],
      { ...SPORTS_SOCIETY_DEFAULTS.houses[1], id: SPORTS_SOCIETY_DEFAULTS.houses[0].id },
    ],
  };
  assert.equal(sportsSocietyContentSchema.safeParse(duplicateHouseIds).success, false);

  const unsafeLinks = {
    ...SPORTS_SOCIETY_DEFAULTS,
    houses: [
      { ...SPORTS_SOCIETY_DEFAULTS.houses[0], rosterPdfUrl: "javascript:alert(1)" },
    ],
  };
  assert.equal(sportsSocietyContentSchema.safeParse(unsafeLinks).success, false);

  const duplicateYears = {
    ...SPORTS_SOCIETY_DEFAULTS,
    houses: [
      {
        ...SPORTS_SOCIETY_DEFAULTS.houses[0],
        championshipHistory: [
          ...SPORTS_SOCIETY_DEFAULTS.houses[0].championshipHistory,
          SPORTS_SOCIETY_DEFAULTS.houses[0].championshipHistory[0],
        ],
      },
    ],
  };
  assert.equal(sportsSocietyContentSchema.safeParse(duplicateYears).success, false);
});

test("Webmaster has explicit sports-society management permission", () => {
  assert.equal(ROLE_PERMISSIONS.WEBMASTER.includes("sports-society.manage"), true);
  assert.equal(ROLE_PERMISSIONS.SUPER_ADMIN.includes("sports-society.manage"), true);
});
