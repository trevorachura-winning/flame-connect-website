/**
 * Festive season, in Kampala time: 1 December to 6 January inclusive.
 * Checked in the browser, so the look switches itself on and off without a
 * new deployment. The message changes with the dates:
 *   1 to 23 Dec   festive season greeting
 *   24 to 26 Dec  Merry Christmas
 *   27 Dec to 6 Jan  Happy New Year
 * Preview with ?festive=season, ?festive=christmas, ?festive=newyear,
 * ?festive=1 (today's phase, or the season greeting) or ?festive=0 (off).
 */
export type FestivePhase = "season" | "christmas" | "newyear";

export const FESTIVE_MESSAGES: Record<FestivePhase, { text: string; short: string; linkText: string; shortLinkText: string; greeting: string; href: string }> = {
  season: {
    text: "The festive season is here. Thank you for a wonderful 2026 from all of us at Flame Connect.",
    short: "Happy festive season from Flame Connect.",
    linkText: "Plan your 2027 with us",
    shortLinkText: "Plan 2027",
    greeting: "Happy holidays",
    href: "/contact",
  },
  christmas: {
    text: "Merry Christmas from all of us at Flame Connect. Wishing you joy, rest and time with the people you love.",
    short: "Merry Christmas from Flame Connect.",
    linkText: "Plan your 2027 with us",
    shortLinkText: "Plan 2027",
    greeting: "Merry Christmas",
    href: "/contact",
  },
  newyear: {
    text: "Happy New Year from all of us at Flame Connect. Here is to a strong 2027.",
    short: "Happy New Year from Flame Connect.",
    linkText: "Plan your 2027 with us",
    shortLinkText: "Plan 2027",
    greeting: "Happy New Year",
    href: "/contact",
  },
};

function kampala(now: Date) {
  const k = new Date(now.getTime() + 3 * 60 * 60 * 1000); // UTC+3, no daylight saving
  return { m: k.getUTCMonth(), d: k.getUTCDate() };
}

export function festivePhase(now: Date = new Date()): FestivePhase | null {
  const { m, d } = kampala(now);
  if (m === 11) return d <= 23 ? "season" : d <= 26 ? "christmas" : "newyear";
  if (m === 0 && d <= 6) return "newyear";
  return null;
}

export function isFestiveDate(now: Date = new Date()): boolean {
  return festivePhase(now) !== null;
}

/** Reads ?festive= from a query string. undefined means no override. */
export function festiveOverride(search: string, now: Date = new Date()): FestivePhase | null | undefined {
  const m = /[?&]festive=(season|christmas|newyear|1|0)(?:&|$)/.exec(search);
  if (!m) return undefined;
  if (m[1] === "0") return null;
  if (m[1] === "1") return festivePhase(now) ?? "season";
  return m[1] as FestivePhase;
}

export function currentFestivePhase(search: string, now: Date = new Date()): FestivePhase | null {
  const o = festiveOverride(search, now);
  return o === undefined ? festivePhase(now) : o;
}
