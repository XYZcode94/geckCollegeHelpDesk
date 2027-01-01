import test from "node:test";
import assert from "node:assert/strict";
import {
  VISITOR_COOKIE_MAX_AGE_SEC,
  getKolkataDateString,
  getUniqueVisitorStats,
  getVisitorCookieOptions,
  hashVisitorId,
  isLikelyAutomatedBot,
  isValidVisitorId,
  recordUniqueVisit,
  resolveVisitorIdentity,
  type VisitorRepository,
} from "../src/lib/visitorCounter";
import { POST as legacyTrackPost } from "../src/app/api/track/route";

function createInMemoryVisitorRepo(): VisitorRepository & {
  visitors: Set<string>;
  daily: Set<string>;
  writes: number;
} {
  const visitors = new Set<string>();
  const daily = new Set<string>();
  let writes = 0;

  return {
    visitors,
    daily,
    get writes() {
      return writes;
    },
    async insertVisitorIfMissing(visitorIdHash: string) {
      writes += 1;
      visitors.add(visitorIdHash);
    },
    async insertDailyVisitIfMissing(visitorIdHash: string, visitDate: string) {
      writes += 1;
      daily.add(`${visitorIdHash}:${visitDate}`);
    },
    async countLifetimeVisitors() {
      return visitors.size;
    },
    async countDailyVisitors(visitDate: string) {
      let count = 0;
      for (const entry of daily) {
        if (entry.endsWith(`:${visitDate}`)) count += 1;
      }
      return count;
    },
  };
}

test("first visit creates one lifetime visitor and one daily visitor", async () => {
  const repo = createInMemoryVisitorRepo();
  const now = new Date("2027-01-01T10:00:00.000Z");

  const res = await recordUniqueVisit({ rawCookieValue: undefined, repo, now });
  assert.equal(res.shouldSetCookie, true);
  assert.equal(res.stats.lifetimeUniqueVisitors, 1);
  assert.equal(res.stats.todayUniqueVisitors, 1);
  assert.equal(res.stats.visitDate, "2027-01-01");
  // Raw cookie must NEVER be stored in the repository
  assert.equal(repo.visitors.has(res.visitorId), false);
  assert.equal(repo.visitors.has(hashVisitorId(res.visitorId)), true);
});

test("repeat visit on the same day does not increment lifetime or daily counts", async () => {
  const repo = createInMemoryVisitorRepo();
  const now = new Date("2027-01-01T10:00:00.000Z");

  const first = await recordUniqueVisit({ rawCookieValue: undefined, repo, now });
  const second = await recordUniqueVisit({
    rawCookieValue: first.visitorId,
    repo,
    now: new Date("2027-01-01T14:00:00.000Z"),
  });

  assert.equal(second.shouldSetCookie, false);
  assert.equal(second.stats.lifetimeUniqueVisitors, 1);
  assert.equal(second.stats.todayUniqueVisitors, 1);
});

test("same visitor on a later Asia/Kolkata date increments daily count only", async () => {
  const repo = createInMemoryVisitorRepo();
  const day1 = new Date("2027-01-01T18:29:59.000Z"); // 23:59:59 IST on 2027-01-01
  const day2 = new Date("2027-01-01T18:30:00.000Z"); // 00:00:00 IST on 2027-01-02

  assert.equal(getKolkataDateString(day1), "2027-01-01");
  assert.equal(getKolkataDateString(day2), "2027-01-02");

  const first = await recordUniqueVisit({ rawCookieValue: undefined, repo, now: day1 });
  const nextDay = await recordUniqueVisit({
    rawCookieValue: first.visitorId,
    repo,
    now: day2,
  });

  assert.equal(first.stats.visitDate, "2027-01-01");
  assert.equal(nextDay.stats.visitDate, "2027-01-02");
  assert.equal(nextDay.stats.lifetimeUniqueVisitors, 1);
  assert.equal(nextDay.stats.todayUniqueVisitors, 1);
  assert.equal(repo.daily.size, 2);
});

test("simultaneous requests for the same visitor create one lifetime and one daily record", async () => {
  const repo = createInMemoryVisitorRepo();
  const now = new Date("2027-01-01T12:00:00.000Z");
  const identity = resolveVisitorIdentity(undefined);

  const results = await Promise.all([
    recordUniqueVisit({ rawCookieValue: identity.visitorId, repo, now }),
    recordUniqueVisit({ rawCookieValue: identity.visitorId, repo, now }),
    recordUniqueVisit({ rawCookieValue: identity.visitorId, repo, now }),
    recordUniqueVisit({ rawCookieValue: identity.visitorId, repo, now }),
  ]);

  assert.equal(repo.visitors.size, 1);
  assert.equal(repo.daily.size, 1);
  for (const r of results) {
    assert.equal(r.stats.lifetimeUniqueVisitors, 1);
    assert.equal(r.stats.todayUniqueVisitors, 1);
  }
});

test("retry after transient database failure succeeds without double counting", async () => {
  const baseRepo = createInMemoryVisitorRepo();
  let failedOnce = false;
  const flakyRepo: VisitorRepository = {
    async insertVisitorIfMissing(hash, now) {
      await baseRepo.insertVisitorIfMissing(hash, now);
    },
    async insertDailyVisitIfMissing(hash, visitDate, now) {
      if (!failedOnce) {
        failedOnce = true;
        throw Object.assign(new Error("Connection closed unexpectedly"), { code: "P1017" });
      }
      await baseRepo.insertDailyVisitIfMissing(hash, visitDate, now);
    },
    countLifetimeVisitors: () => baseRepo.countLifetimeVisitors(),
    countDailyVisitors: (d) => baseRepo.countDailyVisitors(d),
  };

  const res = await recordUniqueVisit({
    rawCookieValue: undefined,
    repo: flakyRepo,
    now: new Date("2027-01-01T10:00:00.000Z"),
  });

  assert.equal(failedOnce, true);
  assert.equal(res.stats.lifetimeUniqueVisitors, 1);
  assert.equal(res.stats.todayUniqueVisitors, 1);
});

test("malformed visitor cookie is rejected and safely replaced", () => {
  assert.equal(isValidVisitorId("bad-cookie"), false);
  assert.equal(isValidVisitorId(""), false);
  assert.equal(isValidVisitorId("../../../etc/passwd"), false);

  const resolved = resolveVisitorIdentity("malformed<script>value");
  assert.equal(resolved.shouldSetCookie, true);
  assert.equal(isValidVisitorId(resolved.visitorId), true);
});

test("cookie options enforce HttpOnly, SameSite=Lax, Path=/, Secure in production, 1-year expiry", () => {
  const prod = getVisitorCookieOptions(true);
  assert.equal(prod.httpOnly, true);
  assert.equal(prod.secure, true);
  assert.equal(prod.sameSite, "lax");
  assert.equal(prod.path, "/");
  assert.equal(prod.maxAge, VISITOR_COOKIE_MAX_AGE_SEC);

  const dev = getVisitorCookieOptions(false);
  assert.equal(dev.secure, false);
  assert.equal(dev.httpOnly, true);
});

test("GET statistics never writes or creates visitor records", async () => {
  const repo = createInMemoryVisitorRepo();
  const stats = await getUniqueVisitorStats({
    repo,
    now: new Date("2027-01-01T10:00:00.000Z"),
  });

  assert.equal(repo.writes, 0);
  assert.equal(stats.lifetimeUniqueVisitors, 0);
  assert.equal(stats.todayUniqueVisitors, 0);
});

test("bot traffic skips database writes", async () => {
  const repo = createInMemoryVisitorRepo();
  assert.equal(isLikelyAutomatedBot("Googlebot/2.1 (+http://www.google.com/bot.html)"), true);
  assert.equal(isLikelyAutomatedBot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0"), false);

  const res = await recordUniqueVisit({
    rawCookieValue: undefined,
    repo,
    skipWrite: true,
    now: new Date("2027-01-01T10:00:00.000Z"),
  });

  assert.equal(repo.writes, 0);
  assert.equal(res.shouldSetCookie, false);
});

test("legacy POST /api/track returns 410 Gone and refuses to inflate global_tracker", async () => {
  const response = await legacyTrackPost();
  assert.equal(response.status, 410);
  const body = (await response.json()) as { success?: boolean; legacy?: boolean };
  assert.equal(body.success, false);
  assert.equal(body.legacy, true);
});

test("database error propagates cleanly so API never fabricates zero counts", async () => {
  const downRepo: VisitorRepository = {
    async insertVisitorIfMissing() {
      throw new Error("DB unreachable");
    },
    async insertDailyVisitIfMissing() {
      throw new Error("DB unreachable");
    },
    async countLifetimeVisitors() {
      throw new Error("DB unreachable");
    },
    async countDailyVisitors() {
      throw new Error("DB unreachable");
    },
  };

  await assert.rejects(() => getUniqueVisitorStats({ repo: downRepo }));
});
