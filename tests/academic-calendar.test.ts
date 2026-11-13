import assert from "node:assert/strict";
import test from "node:test";
import {
  academicCalendarFilterSchema,
  academicCalendarInputSchema,
  buildPublicAcademicCalendarWhere,
  canPublishAcademicCalendar,
  LEGACY_2026_FEATURED_EVENTS,
} from "../src/lib/academic-calendar";
import { BEU_HOLIDAYS_2026 } from "../src/data/beuHolidays2026";
import { ROLE_PERMISSIONS } from "../src/lib/authorization";
import { databaseErrorResponse } from "../src/lib/database-error-response";

const holidayEvent = {
  dateLabel: "2 March - 4 March",
  nameHindi: "होलिकादहन / होली",
  nameEnglish: "Holika Dahan / Holi",
  month: "March",
  isVacation: true,
  category: "Vacation",
  isFeatured: true,
  featuredOrder: 1,
};

function calendarInput(overrides: Record<string, unknown> = {}) {
  return {
    calendarYear: 2026,
    title: "List of Holidays 2026",
    sourceLabel: "Official source",
    pdfUrl: null,
    pdfName: null,
    pdfVerified: false,
    isVerified: true,
    events: [holidayEvent],
    ...overrides,
  };
}

test("legacy 2026 holiday source remains complete and unchanged in shape", () => {
  assert.equal(BEU_HOLIDAYS_2026.length, 28);
  assert.equal(new Set(BEU_HOLIDAYS_2026.map(({ id }) => id)).size, 28);
  assert.deepEqual(
    BEU_HOLIDAYS_2026.find(({ id }) => id === "h-07"),
    {
      id: "h-07",
      date: "2 March - 4 March",
      nameHindi: "होलिकादहन / होली",
      nameEnglish: "Holika Dahan / Holi",
      month: "March",
      isVacation: true,
    }
  );
  assert.equal(BEU_HOLIDAYS_2026.every((event) => (
    event.date && event.nameHindi && event.nameEnglish && event.month
  )), true);
  assert.deepEqual(LEGACY_2026_FEATURED_EVENTS, {
    "h-03": { order: 1, category: "Gazetted" },
    "h-07": { order: 2, category: "Vacation" },
    "h-09": { order: 3, category: "State Day" },
    "h-08": { order: 4, category: "Gazetted" },
    "h-14": { order: 5, category: "National" },
  });
});

test("calendar validation keeps ranges as text and rejects unsafe PDFs and malformed featured events", () => {
  assert.equal(academicCalendarInputSchema.safeParse(calendarInput()).success, true);
  assert.equal(
    academicCalendarInputSchema.safeParse(calendarInput({ pdfUrl: "https://example.edu/calendar.pdf" })).success,
    true
  );
  assert.equal(
    academicCalendarInputSchema.safeParse(calendarInput({ pdfUrl: "http://example.edu/calendar.pdf" })).success,
    false
  );
  assert.equal(
    academicCalendarInputSchema.safeParse(calendarInput({ pdfUrl: "calendar.pdf" })).success,
    false
  );
  assert.equal(
    academicCalendarInputSchema.safeParse(calendarInput({
      events: [{ ...holidayEvent, isFeatured: false }],
    })).success,
    false
  );
  assert.equal(academicCalendarFilterSchema.safeParse({ year: "2026" }).success, true);
  assert.equal(academicCalendarFilterSchema.safeParse({ year: "20" }).success, false);
});

test("public calendar queries only select published, verified, unarchived records", () => {
  assert.deepEqual(buildPublicAcademicCalendarWhere({}), {
    isPublished: true,
    isVerified: true,
    archivedAt: null,
  });
  assert.deepEqual(buildPublicAcademicCalendarWhere({ year: 2026 }), {
    isPublished: true,
    isVerified: true,
    archivedAt: null,
    calendarYear: 2026,
  });
});

test("publishing requires verified content and at least one complete event", () => {
  const ready = {
    calendarYear: 2026,
    isVerified: true,
    events: [{
      dateLabel: "1 January",
      nameHindi: "नववर्ष आरम्भ",
      nameEnglish: "New Year Start",
      month: "January",
    }],
  };
  assert.equal(canPublishAcademicCalendar(ready), true);
  assert.equal(canPublishAcademicCalendar({ ...ready, isVerified: false }), false);
  assert.equal(canPublishAcademicCalendar({ ...ready, events: [] }), false);
});

test("Webmaster has explicit view and management permissions for academic calendars", () => {
  assert.equal(ROLE_PERMISSIONS.WEBMASTER.includes("academic-calendar.view"), true);
  assert.equal(ROLE_PERMISSIONS.WEBMASTER.includes("academic-calendar.manage"), true);
});

test("database error handling tells operators how to initialize a missing schema", async () => {
  const calendarResponse = databaseErrorResponse({ code: "P2021" }, "academic calendar");
  const calendarBody = await calendarResponse.json();
  assert.equal(calendarResponse.status, 503);
  assert.match(calendarBody.message, /npm run migrate:academic-calendar/);

  const timetableResponse = databaseErrorResponse({ code: "P2022" }, "timetable");
  const timetableBody = await timetableResponse.json();
  assert.equal(timetableResponse.status, 503);
  assert.match(timetableBody.message, /npm run migrate:timetable/);
});
