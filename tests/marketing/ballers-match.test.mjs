import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { load } from "../assistant/run-index.mjs";

const M = load("lib/ballers-match.ts");
const B = load("content/ballers.ts");
const CLUB = "Ballers 19 FC";
const SITE = "https://ballers.flameconnect.tech";

// Sample data for the tests only. The site itself shows no fixtures until the league publishes them.
const sample = [
  { date: "2027-02-13", time: "15:30", opponent: "Sample United", venue: "Sample Ground", home: false },
  { date: "2027-02-06", time: "16:00", opponent: "Test Rovers", venue: "Test Field", home: true, score: "2-1", note: "Late winner." },
  { date: "2027-02-20", opponent: "Draft City", home: true },
  { date: "2027-01-30", time: "10:00", opponent: "Mock FC", home: true, score: "0-0" },
];

test("next match and latest result do not depend on the clock", () => {
  assert.equal(M.nextFixture(sample).opponent, "Sample United");
  assert.equal(M.latestResult(sample).opponent, "Test Rovers");
  assert.equal(M.form(sample).join(""), "DW");
  assert.equal(M.outcome("1-3"), "L");
  assert.equal(M.outcome("abc"), undefined);
});

test("kick-off is Kampala time", () => {
  assert.equal(M.kickoff(sample[0]).toISOString(), "2027-02-13T12:30:00.000Z");
  assert.match(M.formatKickoff(sample[2]), /to be confirmed/);
});

test("calendar links and feed are well formed", () => {
  const g = new URL(M.googleCalendarUrl(sample[0], CLUB, SITE));
  assert.equal(g.searchParams.get("dates"), "20270213T123000Z/20270213T143000Z");
  assert.equal(g.searchParams.get("text"), "Sample United vs Ballers 19 FC");
  assert.equal(new URL(M.googleCalendarUrl(sample[2], CLUB, SITE)).searchParams.get("dates"), "20270220/20270221");
  const ics = M.icsFor(sample, CLUB, SITE, "Ballers 19 FC Season 6");
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 4);
  assert.match(ics, /DTSTART;VALUE=DATE:20270220/);
  assert.match(ics, /SUMMARY:Ballers 19 FC vs Test Rovers \(Ballers 19 FC 2-1\)/);
  assert.match(ics, /UID:2027-02-13-sample-united@ballers\.flameconnect\.tech/);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.equal(M.icsFor([], CLUB, SITE, "x").includes("VEVENT"), false);
});

test("sponsor links carry referral tags", () => {
  const u = new URL(M.sponsorUrl("https://example.com/shop?x=1", "hypnotic-scents"));
  assert.equal(u.searchParams.get("x"), "1");
  assert.equal(u.searchParams.get("utm_source"), "ballers.flameconnect.tech");
  assert.equal(u.searchParams.get("utm_campaign"), "ballers-season-6-hypnotic-scents");
});

test("sponsors have unique slugs and no invented details", () => {
  const slugs = B.SPONSORS.map((s) => s.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const s of B.SPONSORS) assert.match(s.slug, /^[a-z0-9-]+$/);
  // About text and links are added only once each sponsor supplies them.
  for (const s of B.SPONSORS) {
    assert.equal(s.about, undefined, `${s.name} about text needs the sponsor's approval first`);
    assert.equal(s.url, undefined, `${s.name} link needs the sponsor's confirmation first`);
  }
});

test("match centre is wired in and works without a server", () => {
  const page = readFileSync("app/ballers/page.tsx", "utf8");
  assert.match(page, /<MatchCentre/);
  assert.match(page, /season\.ics/);
  const feed = readFileSync("app/ballers/season.ics/route.ts", "utf8");
  assert.match(feed, /force-static/);
  const go = readFileSync("app/ballers/go/[slug]/page.tsx", "utf8");
  assert.match(go, /dynamicParams = false/);
  assert.match(go, /robots: \{ index: false/);
});

test("fan features stay honest and minimal", () => {
  assert.equal(B.KIT_INTEREST_OPEN, false, "kit interest opens only once the club confirms replica orders");
  for (const f of B.FIXTURES) {
    assert.ok(!f.votingOpen || f.score, "voting opens only after a result is in");
    for (const ph of f.photos ?? []) assert.ok(ph.alt.length > 10, "match photos need alt text");
  }
  const vote = readFileSync("components/ballers/PotmVote.tsx", "utf8");
  assert.match(vote, /submitBallersVote\(\{ match: matchLabel, shirtNumber/, "a vote carries only the match and a shirt number");
  const kit = readFileSync("components/ballers/KitInterest.tsx", "utf8");
  assert.match(kit, /name="consent" required/, "kit list needs explicit consent");
  const privacy = readFileSync("app/privacy/page.tsx", "utf8");
  assert.match(privacy, /Ballers 19 FC club website/);
  assert.match(privacy, /Ballers 19 FC club forms/);
});

test("last season photos exist, are light and credited", () => {
  assert.ok(B.LAST_SEASON_PHOTOS.length >= 8);
  for (const ph of B.LAST_SEASON_PHOTOS) {
    const f = `public${ph.src}`;
    assert.ok(existsSync(f), f);
    assert.ok(statSync(f).size < 250_000, `${f} too heavy`);
    assert.ok(ph.alt.length > 30, `${f} needs descriptive alt text`);
  }
  assert.match(readFileSync("app/ballers/page.tsx", "utf8"), /Photos: \{CLUB\.league\}/);
});
