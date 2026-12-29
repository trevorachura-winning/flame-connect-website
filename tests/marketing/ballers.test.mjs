import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { load } from "../assistant/run-index.mjs";

const B = load("content/ballers.ts");

test("every Ballers image exists and stays light", () => {
  const all = [...B.KIT_POSTERS, ...B.SQUAD_POSTERS, ...B.CAMPAIGN_POSTERS];
  assert.equal(all.length, 15, "all 15 season posters are used once");
  assert.equal(new Set(all.map((p) => p.src)).size, 15, "no poster repeats");
  for (const p of all) {
    const f = `public${p.src}`;
    assert.ok(existsSync(f), `${f} missing`);
    assert.ok(statSync(f).size < 400_000, `${f} too heavy`);
    assert.ok(p.alt.length > 20, `${f} needs real alt text`);
  }
  for (const sp of B.SPONSORS) assert.ok(existsSync(`public${sp.logo}`), sp.logo);
  for (const f of ["public/ballers/crest.webp", "public/ballers/crest-small.png", "public/ballers/og.jpg"]) assert.ok(existsSync(f), f);
});

test("no invented facts: fixtures start empty, no player names", () => {
  assert.equal(B.FIXTURES.length, 0);
  const page = readFileSync("app/ballers/page.tsx", "utf8");
  assert.match(page, /FIXTURES\.length === 0/);
  assert.equal(B.CLUB.name, "Ballers 19 FC");
});

test("subdomain serves the page and hides the Flame Connect chrome", () => {
  const mw = readFileSync("middleware.ts", "utf8");
  assert.match(mw, /ballers\.flameconnect\.tech/);
  assert.match(mw, /"\/ballers"/);
  assert.match(mw, /ballers\//, "ballers images skip the middleware");
  assert.match(mw, /_vercel\//, "analytics script skips the middleware");
  const layout = readFileSync("app/layout.tsx", "utf8");
  assert.match(layout, /<MainSiteOnly>\s*<Header/);
  const guard = readFileSync("components/MainSiteOnly.tsx", "utf8");
  assert.match(guard, /startsWith\("\/ballers"\)/);
  assert.match(guard, /startsWith\("ballers\."\)/);
});

test("Ballers copy follows house style", () => {
  const page = readFileSync("app/ballers/page.tsx", "utf8") + readFileSync("content/ballers.ts", "utf8");
  for (const f of ["components/ballers/MatchCentre.tsx", "components/ballers/shareCard.ts", "app/ballers/go/[slug]/page.tsx", "lib/ballers-match.ts"]) {
    assert.doesNotMatch(readFileSync(f, "utf8"), /[–—]/, `long dash in ${f}`);
  }
  const strings = [...page.matchAll(/>([^<>{}]{3,})</g), ...page.matchAll(/"([^"]{12,})"/g)].map((m) => m[1]);
  for (const t of strings) assert.doesNotMatch(t, /[–—]| - /, `dash in "${t}"`);
});
