/**
 * Ballers 19 FC microsite (ballers.flameconnect.tech).
 *
 * Flame Connect is the club's digital partner. Everything here is approved
 * season material: no player names (photos only, owner decision 28 Dec 2026),
 * no invented fixtures or scores. Add fixtures to FIXTURES when the league
 * publishes them; the page shows them automatically.
 */
export const BALLERS_ORIGIN = "https://ballers.flameconnect.tech";

export const CLUB = {
  name: "Ballers 19 FC",
  crestName: "Ballers 19 United",
  motto: "Class of Fortune",
  established: "2025",
  league: "Macos League",
  season: "Season 6, 2027",
};

export type Poster = { src: string; alt: string };

const p = (file: string, alt: string): Poster => ({ src: `/ballers/${file}.webp`, alt });

export const KIT_POSTERS: Poster[] = [
  p("back-for-more", "Two Ballers 19 FC shirts, numbers 12 and 10, in front of the BALLERS wordmark. Back for more."),
  p("look-closer", "Season 6 shirts folded into a spiral showing the blue and white stripes. Look closer."),
  p("new-kit-panels", "New kit poster with close-ups of the crest, the HB mark and the Hypnotic Scents logo on the shirt."),
  p("new-kit-trio", "Three club members in the new home and away shirts. New kit."),
];

export const SQUAD_POSTERS: Poster[] = [
  p("class-of-fortune", "Six club members in the new kit by a stone wall. Class of Fortune."),
  p("same-corner", "The squad posed on and around a stone wall in the new kit. Same corner."),
  p("this-is-us", "Club members laughing together in the new kit. This is us."),
  p("good-to-be-back", "The squad sharing a joke under the trees. Good to be back."),
  p("players-fans", "A player and a fan side by side in the club shirts. Players and fans."),
  p("good-company", "Photo collage of the squad in the new kit. Good company."),
];

export const CAMPAIGN_POSTERS: Poster[] = [
  p("new-drip", "Two club members in the new shirts against a painted city street. New drip."),
  p("hypnotic", "A club member in the Hypnotic Scents shirt under the trees. Hypnotic."),
  p("new-stripes", "The squad by a brick wall in the new kit. New stripes."),
  p("new-kit", "Three club members in the new kit against a blue wave pattern. New kit."),
  p("say-less", "Two club members in the new shirts beside the club crest. Say less."),
];

export type Sponsor = { name: string; role: string; logo: string; width: number; height: number };

export const SPONSORS: Sponsor[] = [
  { name: "Macos League", role: "The league", logo: "/ballers/logo-macos-league.png", width: 117, height: 102 },
  { name: "Hypnotic Scents", role: "Shirt sponsor", logo: "/ballers/logo-hypnotic-scents.png", width: 145, height: 80 },
  { name: "Kayondo Ronnie Jr Foundation", role: "Kit partner", logo: "/ballers/logo-kayondo-foundation.png", width: 135, height: 75 },
];

export type Fixture = {
  date: string; // ISO date, e.g. "2027-02-06"
  opponent: string;
  venue?: string;
  home: boolean;
  /** Final score from Ballers 19 FC's side, e.g. "2-1". Leave out until played. */
  score?: string;
};

/** Season 6 fixtures. Empty until the league publishes the schedule. */
export const FIXTURES: Fixture[] = [];
