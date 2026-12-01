import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "../assistant/run-index.mjs";

const { isFestiveDate, festivePhase, festiveOverride, currentFestivePhase, FESTIVE_MESSAGES } = load("lib/season.ts");
const at = (iso) => new Date(iso);

test("festive season runs 1 Dec to 6 Jan, Kampala time", () => {
  assert.equal(isFestiveDate(at("2026-11-30T20:59:00Z")), false, "30 Nov 23:59 EAT");
  assert.equal(isFestiveDate(at("2026-11-30T21:00:00Z")), true, "1 Dec 00:00 EAT");
  assert.equal(isFestiveDate(at("2027-01-06T20:59:00Z")), true, "6 Jan 23:59 EAT");
  assert.equal(isFestiveDate(at("2027-01-06T21:00:00Z")), false, "7 Jan 00:00 EAT");
  assert.equal(isFestiveDate(at("2027-07-01T12:00:00Z")), false);
});

test("message follows the calendar: season, then Christmas, then New Year", () => {
  assert.equal(festivePhase(at("2026-12-01T10:00:00Z")), "season");
  assert.equal(festivePhase(at("2026-12-23T20:59:00Z")), "season", "23 Dec 23:59 EAT");
  assert.equal(festivePhase(at("2026-12-23T21:00:00Z")), "christmas", "24 Dec 00:00 EAT");
  assert.equal(festivePhase(at("2026-12-26T20:59:00Z")), "christmas");
  assert.equal(festivePhase(at("2026-12-26T21:00:00Z")), "newyear", "27 Dec 00:00 EAT");
  assert.equal(festivePhase(at("2027-01-03T10:00:00Z")), "newyear");
  assert.doesNotMatch(FESTIVE_MESSAGES.season.text + FESTIVE_MESSAGES.season.short + FESTIVE_MESSAGES.season.greeting, /Christmas/, "no Christmas wishes before Christmas");
});

test("preview override", () => {
  const dec1 = at("2026-12-01T10:00:00Z");
  assert.equal(festiveOverride("?festive=christmas", dec1), "christmas");
  assert.equal(festiveOverride("?festive=1", dec1), "season");
  assert.equal(festiveOverride("?festive=0", dec1), null);
  assert.equal(festiveOverride("", dec1), undefined);
  assert.equal(currentFestivePhase("", at("2027-03-01T10:00:00Z")), null);
});

test("festive copy follows house style and the layer respects reduced motion", () => {
  for (const m of Object.values(FESTIVE_MESSAGES)) {
    assert.ok(m.short.length <= 42, `phone ribbon stays short: ${m.short}`);
    for (const t of [m.text, m.short, m.linkText, m.shortLinkText, m.greeting]) assert.doesNotMatch(t, /[–—]| - /);
  }
  const layer = readFileSync("components/seasonal/FestiveLayer.tsx", "utf8");
  assert.match(layer, /prefers-reduced-motion: reduce/);
  assert.match(layer, /visibilitychange/);
  const css = readFileSync("styles/festive.css", "utf8");
  assert.match(css, /pointer-events: none/);
  assert.match(css, /url\("\/seasonal\/garland\.svg"\)/);
  for (const f of ["public/seasonal/garland.svg", "public/seasonal/santa-hat.svg"]) assert.match(readFileSync(f, "utf8"), /^<svg/);
});
