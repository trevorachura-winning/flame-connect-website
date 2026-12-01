/**
 * Festive season window, in Kampala time: 1 December to 6 January inclusive.
 * Checked in the browser, so the Christmas look switches itself on and off
 * without a new deployment. Preview any time with ?festive=1 (or ?festive=0).
 */
export const FESTIVE_RIBBON = {
  text: "Season's greetings from all of us at Flame Connect. Wishing you a joyful Christmas and a strong start to 2027.",
  short: "Merry Christmas from Flame Connect.",
  href: "/contact",
  linkText: "Plan your 2027 with us",
  shortLinkText: "Plan 2027",
};

export function isFestiveDate(now: Date = new Date()): boolean {
  const k = new Date(now.getTime() + 3 * 60 * 60 * 1000); // UTC+3, no daylight saving
  const m = k.getUTCMonth();
  const d = k.getUTCDate();
  return m === 11 || (m === 0 && d <= 6);
}

export function festiveOverride(search: string): boolean | null {
  const m = /[?&]festive=([01])(?:&|$)/.exec(search);
  return m ? m[1] === "1" : null;
}
