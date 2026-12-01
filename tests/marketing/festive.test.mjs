import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "../assistant/run-index.mjs";

const { isFestiveDate, festiveOverride, FESTIVE_RIBBON } = load("lib/season.ts");
const at = (iso) => new Date(iso);

test("festive season runs 1 Dec to 6 Jan, Kampala time", () => {
  assert.equal(isFestiveDate(at("2026-11-30T20:59:00Z")), false, "30 Nov 23:59 EAT");
  assert.equal(isFestiveDate(at("2026-11-30T21:00:00Z")), true, "1 Dec 00:00 EAT");
  assert.equal(isFestiveDate(at("2026-12-25T10:00:00Z")), true);
  assert.equal(isFestiveDate(at("2027-01-06T20:59:00Z")), true, "6 Jan 23:59 EAT");
  assert.equal(isFestiveDate(at("2027-01-06T21:00:00Z")), false, "7 Jan 00:00 EAT");
  assert.equal(isFestiveDate(at("2027-07-01T12:00:00Z")), false);
});

test("preview override", () => {
  assert.equal(festiveOverride("?festive=1"), true);
  assert.equal(festiveOverride("?festive=0"), false);
  assert.equal(festiveOverride(""), null);
});

test("festive copy follows house style and the layer respects reduced motion", () => {
  assert.ok(FESTIVE_RIBBON.short.length <= 40, "phone ribbon stays one line");
  for (const t of [FESTIVE_RIBBON.text, FESTIVE_RIBBON.linkText, FESTIVE_RIBBON.short, FESTIVE_RIBBON.shortLinkText]) assert.doesNotMatch(t, /[–—]| - /);
  const layer = readFileSync("components/seasonal/FestiveLayer.tsx", "utf8");
  assert.match(layer, /prefers-reduced-motion: reduce/);
  assert.match(layer, /visibilitychange/);
  assert.match(readFileSync("styles/festive.css", "utf8"), /pointer-events: none/);
});
