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

export type Sponsor = {
  /** Used in the tracked link /ballers/go/<slug>. Keep it short and stable. */
  slug: string;
  name: string;
  role: string;
  logo: string;
  width: number;
  height: number;
  /** One or two sentences the sponsor has approved. Leave out until they send it. */
  about?: string;
  /** The sponsor's own website or social page. The Visit button shows only when this is set. */
  url?: string;
};

export const SPONSORS: Sponsor[] = [
  { slug: "macos-league", name: "Macos League", role: "The league", logo: "/ballers/logo-macos-league.png", width: 117, height: 102 },
  { slug: "hypnotic-scents", name: "Hypnotic Scents", role: "Shirt sponsor", logo: "/ballers/logo-hypnotic-scents.png", width: 145, height: 80 },
  { slug: "kayondo-foundation", name: "Kayondo Ronnie Jr Foundation", role: "Kit partner", logo: "/ballers/logo-kayondo-foundation.png", width: 135, height: 75 },
];

export type Fixture = {
  /** Match day in Kampala, YYYY-MM-DD, e.g. "2027-02-06". */
  date: string;
  /** Kick-off in Kampala, 24-hour HH:MM, e.g. "15:00". Leave out while it is to be confirmed. */
  time?: string;
  opponent: string;
  /** Ground name as the league writes it. Used for the directions link too. */
  venue?: string;
  home: boolean;
  /** Final score from Ballers 19 FC's side, e.g. "2-1". Leave out until played. */
  score?: string;
  /** Optional one-line match note after the game, e.g. "Comeback in the second half." */
  note?: string;
  /** Set true after the final whistle to open the player of the match vote (by shirt number). */
  votingOpen?: boolean;
  /** Shirt number fans voted player of the match. Add once voting closes. */
  playerOfTheMatch?: number;
  /** Match photos in public/ballers/matches/. Only photos the club has cleared for publishing. */
  photos?: { src: string; alt: string }[];
};

/**
 * Replica kit interest form. Keep false until the club confirms it will take
 * orders: switching it on tells fans that replica shirts are planned.
 */
export const KIT_INTEREST_OPEN = true;
export const KIT_SIZES = ["S", "M", "L", "XL", "XXL", "3XL"] as const;

/** Season 6 fixtures. Empty until the league publishes the schedule. */
export const FIXTURES: Fixture[] = [
  { date: "2027-01-23", time: "16:00", opponent: "Sample Opponent A", venue: "Sample Ground", home: true, score: "2-1", playerOfTheMatch: 10, photos: [
    { src: "/ballers/this-is-us.webp", alt: "QA sample photo one, not a real match photo" },
    { src: "/ballers/good-to-be-back.webp", alt: "QA sample photo two, not a real match photo" },
    { src: "/ballers/players-fans.webp", alt: "QA sample photo three, not a real match photo" } ] },
  { date: "2027-01-30", time: "10:00", opponent: "Sample Opponent B", home: false, score: "0-0", votingOpen: true },
  { date: "2027-02-13", time: "15:30", opponent: "Sample Opponent C", venue: "Sample Ground", home: false },
];
