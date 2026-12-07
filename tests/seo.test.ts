import assert from "node:assert/strict";
import test from "node:test";

import { createPageMetadata, SITE_URL, uniqueSitemapEntries } from "../src/lib/seo";
import robots from "../src/app/robots";
import { GET as getLlms } from "../src/app/llms.txt/route";

test("SEO canonical URLs normalize the configured site origin and page path", () => {
  const metadata = createPageMetadata({
    path: "/departments/cse",
    title: "Computer Science & Engineering | GEC Kishanganj",
    description: "Department information.",
  });

  assert.equal(metadata.alternates?.canonical, `${SITE_URL}/departments/cse`);
  assert.equal(
    (metadata.openGraph as { url?: string }).url,
    `${SITE_URL}/departments/cse`
  );
  assert.equal(metadata.title, "Computer Science & Engineering");
});

test("sitemap entries are unique by canonical origin and pathname", () => {
  const entries = uniqueSitemapEntries([
    { url: `${SITE_URL}/campus/hostel` },
    { url: `${SITE_URL}/campus/hostel`, lastModified: "2026-12-01" },
    { url: `${SITE_URL}/notices` },
    { url: `${SITE_URL}/notices?category=academic` },
    { url: `${SITE_URL}/departments/cse` },
  ]);

  assert.deepEqual(entries, [
    { url: `${SITE_URL}/campus/hostel`, lastModified: "2026-12-01" },
    { url: `${SITE_URL}/notices` },
    { url: `${SITE_URL}/departments/cse` },
  ]);
});

test("robots policy keeps public crawling open and excludes internal routes", () => {
  const policy = robots();
  const rules = Array.isArray(policy.rules) ? policy.rules[0] : policy.rules;

  assert.equal(rules.allow, "/");
  assert.ok(Array.isArray(rules.disallow));
  assert.ok(rules.disallow.includes("/admin"));
  assert.ok(rules.disallow.includes("/staff"));
  assert.ok(rules.disallow.includes("/student/"));
  assert.ok(
    !rules.disallow.some((path) => "/student-helpdesk".startsWith(path))
  );
  assert.ok(rules.disallow.includes("/api"));
  assert.equal(policy.sitemap, `${SITE_URL}/sitemap.xml`);
});

test("llms.txt serves public content as plain text without restricted details", async () => {
  const response = getLlms();
  const content = await response.text();

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /^text\/plain/);
  assert.match(content, /Government Engineering College Kishanganj/);
  assert.match(content, /previous-year question papers/);
  assert.match(content, /account-specific records/);
  assert.doesNotMatch(content, /@geckishanganj\.ac\.in/);
});
