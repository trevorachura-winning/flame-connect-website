import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import vm from "node:vm";

const layout = readFileSync("app/layout.tsx", "utf8");
const script = layout.match(/const INTRO_SCRIPT = `([^`]+)`/)[1];

function run({ host = "www.flameconnect.tech", path = "/", reduce = false, seen = false } = {}) {
  const classes = new Set();
  const store = new Map(seen ? [["fc-intro", "1"]] : []);
  const timers = [];
  const ctx = {
    document: {
      documentElement: { classList: { add: (...c) => c.forEach((x) => classes.add(x)), remove: (...c) => c.forEach((x) => classes.delete(x)), contains: (c) => classes.has(c) } },
      addEventListener() {},
      removeEventListener() {},
      getElementById: () => null,
    },
    location: { hostname: host, pathname: path },
    matchMedia: () => ({ matches: reduce }),
    sessionStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    setTimeout: (fn, ms) => timers.push({ fn, ms }),
    clearTimeout() {},
    Node: class {},
  };
  vm.runInNewContext(script, ctx);
  return { on: classes.has("intro-on"), timers, store };
}

test("logo intro plays once per visit on the main site", () => {
  const first = run();
  assert.equal(first.on, true);
  assert.ok(first.timers.some((t) => t.ms >= 2900 && t.ms <= 3200), "about three seconds");
  assert.equal(first.store.get("fc-intro"), "1");
  assert.equal(run({ seen: true }).on, false, "not again in the same visit");
});

test("logo intro never shows on the Ballers site or for reduced motion", () => {
  assert.equal(run({ host: "ballers.flameconnect.tech" }).on, false);
  assert.equal(run({ path: "/ballers" }).on, false);
  assert.equal(run({ reduce: true }).on, false);
});

test("logo intro is hidden without JavaScript and stays light", () => {
  const css = readFileSync("app/globals.css", "utf8");
  assert.match(css, /\.fc-intro \{ display: none; \}/);
  assert.match(layout, /aria-hidden="true"/);
  const img = "public/brand/flame-connect-intro.webp";
  assert.ok(existsSync(img));
  assert.ok(statSync(img).size < 80_000);
});
