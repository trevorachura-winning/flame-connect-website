import { BALLERS_ORIGIN, CLUB, FIXTURES } from "../../../content/ballers";
import { icsFor } from "../../../lib/ballers-match";

/** Whole-season calendar feed. Subscribing keeps fans' calendars in step as fixtures are added. */
export const dynamic = "force-static";

export function GET() {
  const body = icsFor(FIXTURES, CLUB.name, BALLERS_ORIGIN, `${CLUB.name} ${CLUB.season}`);
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="ballers-19-fc-season.ics"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
