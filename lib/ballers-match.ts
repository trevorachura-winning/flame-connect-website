/**
 * Matchday helpers for the Ballers 19 FC site. Pure functions, no browser
 * APIs, so the page, the calendar feed and the tests share one source of truth.
 * All times are Kampala time (UTC+3, no daylight saving).
 */
import type { Fixture } from "../content/ballers";

const KAMPALA = "+03:00";
const MATCH_MINUTES = 120;

export function fixtureId(f: Fixture): string {
  const opp = f.opponent.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${f.date}-${opp}`;
}

/** Kick-off as a Date. Without a confirmed time, midday is used for ordering only. */
export function kickoff(f: Fixture): Date {
  return new Date(`${f.date}T${f.time ?? "12:00"}:00${KAMPALA}`);
}

export const isPlayed = (f: Fixture) => Boolean(f.score);

export function sortFixtures(list: Fixture[]): Fixture[] {
  return [...list].sort((a, b) => kickoff(a).getTime() - kickoff(b).getTime());
}

/** Next match: the earliest one without a score. Time independent, so server and client agree. */
export function nextFixture(list: Fixture[]): Fixture | undefined {
  return sortFixtures(list).find((f) => !isPlayed(f));
}

export function latestResult(list: Fixture[]): Fixture | undefined {
  return sortFixtures(list).filter(isPlayed).pop();
}

/** "W", "D" or "L" from a score written from Ballers 19 FC's side, e.g. "2-1". */
export function outcome(score: string): "W" | "D" | "L" | undefined {
  const m = score.match(/^\s*(\d+)\s*[-:]\s*(\d+)\s*$/);
  if (!m) return undefined;
  const us = Number(m[1]);
  const them = Number(m[2]);
  return us > them ? "W" : us === them ? "D" : "L";
}

/** Last five results, oldest first. */
export function form(list: Fixture[]): ("W" | "D" | "L")[] {
  return sortFixtures(list)
    .filter(isPlayed)
    .map((f) => outcome(f.score!))
    .filter((o): o is "W" | "D" | "L" => Boolean(o))
    .slice(-5);
}

export function matchTitle(f: Fixture, club: string): string {
  return f.home ? `${club} vs ${f.opponent}` : `${f.opponent} vs ${club}`;
}

export function formatDay(f: Fixture): string {
  return new Date(`${f.date}T12:00:00${KAMPALA}`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Kampala",
  });
}

export function formatKickoff(f: Fixture): string {
  return f.time ? `${formatDay(f)}, ${f.time}` : `${formatDay(f)}, kick-off to be confirmed`;
}

export function mapsUrl(venue: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue}, Kampala, Uganda`)}`;
}

const utcStamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const dayStamp = (iso: string) => iso.replace(/-/g, "");
const nextDay = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};

export function googleCalendarUrl(f: Fixture, club: string, siteUrl: string): string {
  const start = kickoff(f);
  const dates = f.time
    ? `${utcStamp(start)}/${utcStamp(new Date(start.getTime() + MATCH_MINUTES * 60_000))}`
    : `${dayStamp(f.date)}/${dayStamp(nextDay(f.date))}`;
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: matchTitle(f, club),
    dates,
    details: `${f.time ? "" : "Kick-off time to be confirmed. "}Follow the club at ${siteUrl}`,
  });
  if (f.venue) q.set("location", f.venue);
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

const esc = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** iCalendar text for one or more fixtures (Apple Calendar, Outlook, Google import). */
export function icsFor(list: Fixture[], club: string, siteUrl: string, calName: string): string {
  const host = new URL(siteUrl).host;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Flame Connect//Ballers 19 FC//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(calName)}`,
    "X-WR-TIMEZONE:Africa/Kampala",
  ];
  for (const f of sortFixtures(list)) {
    const start = kickoff(f);
    lines.push("BEGIN:VEVENT", `UID:${fixtureId(f)}@${host}`, `DTSTAMP:${utcStamp(start)}`);
    if (f.time) {
      lines.push(`DTSTART:${utcStamp(start)}`, `DTEND:${utcStamp(new Date(start.getTime() + MATCH_MINUTES * 60_000))}`);
    } else {
      lines.push(`DTSTART;VALUE=DATE:${dayStamp(f.date)}`, `DTEND;VALUE=DATE:${dayStamp(nextDay(f.date))}`);
    }
    const summary = f.score ? `${matchTitle(f, club)} (${club} ${f.score})` : matchTitle(f, club);
    lines.push(`SUMMARY:${esc(summary)}`);
    if (f.venue) lines.push(`LOCATION:${esc(f.venue)}`);
    lines.push(`DESCRIPTION:${esc(`${f.time ? "" : "Kick-off time to be confirmed. "}${siteUrl}`)}`, `URL:${siteUrl}`, "END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

/** Outbound sponsor link with referral tags, so sponsors can see visits from the club site. */
export function sponsorUrl(url: string, slug: string): string {
  const u = new URL(url);
  u.searchParams.set("utm_source", "ballers.flameconnect.tech");
  u.searchParams.set("utm_medium", "sponsor");
  u.searchParams.set("utm_campaign", `ballers-season-6-${slug}`);
  return u.toString();
}
