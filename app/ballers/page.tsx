import type { Metadata } from "next";
import Image from "next/image";
import {
  BALLERS_ORIGIN,
  CAMPAIGN_POSTERS,
  CLUB,
  FIXTURES,
  KIT_INTEREST_OPEN,
  KIT_POSTERS,
  LAST_SEASON_PHOTOS,
  SPONSORS,
  SQUAD_POSTERS,
  type Poster,
} from "../../content/ballers";
import { SITE } from "../../lib/site";
import { whatsappHref } from "../../lib/links";
import { formatDay, sortFixtures } from "../../lib/ballers-match";
import { MatchCentre } from "../../components/ballers/MatchCentre";
import { KitInterest } from "../../components/ballers/KitInterest";
import s from "../../styles/ballers.module.css";

/** Club display faces, loaded only on this page. A stylesheet link instead of
 *  next/font, whose Google loader fails on Bodoni Moda in CI. */
const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@700..900&family=Playfair+Display:ital,wght@1,400;1,500&display=swap";

const TITLE = `${CLUB.name} | ${CLUB.league} ${CLUB.season}`;
const DESCRIPTION = `${CLUB.name} is back for ${CLUB.league} ${CLUB.season}. New kit, same corner. Class of Fortune, est. ${CLUB.established}. Digital partner: Flame Connect.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: BALLERS_ORIGIN },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: BALLERS_ORIGIN,
    siteName: CLUB.name,
    type: "website",
    images: [{ url: `${BALLERS_ORIGIN}/ballers/og.jpg`, width: 1200, height: 630, alt: `${CLUB.name} squad in the new Season 6 kit` }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [`${BALLERS_ORIGIN}/ballers/og.jpg`] },
  icons: { icon: "/ballers/crest-small.png" },
};

function Gallery({ posters, priorityFirst = false }: { posters: Poster[]; priorityFirst?: boolean }) {
  return (
    <div className={s.gallery}>
      {posters.map((poster, i) => (
        <a key={poster.src} className={s.poster} href={poster.src} target="_blank" rel="noopener" aria-label={`Open poster: ${poster.alt}`}>
          <Image
            src={poster.src}
            alt={poster.alt}
            width={1024}
            height={1280}
            sizes="(max-width: 40rem) 100vw, (max-width: 64rem) 50vw, 33vw"
            priority={priorityFirst && i === 0}
          />
        </a>
      ))}
    </div>
  );
}


export default function BallersPage() {
  const shareText = `${CLUB.name} is back for ${CLUB.league} ${CLUB.season}. ${BALLERS_ORIGIN}`;
  const share = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const sponsorChat = whatsappHref(`Hello Flame Connect, I would like to talk about sponsoring ${CLUB.name}.`);
  const flame = SITE.siteUrl;
  const sorted = sortFixtures(FIXTURES);
  const played = sorted.filter((f) => f.score).reverse();
  const upcoming = sorted.filter((f) => !f.score);
  const albums = played.filter((f) => f.photos && f.photos.length > 0);

  return (
    <div className={s.site}>
      <link rel="stylesheet" href={FONTS_HREF} precedence="default" />
      <header className={s.top}>
        <a href={BALLERS_ORIGIN} className={s.topBrand}>
          <Image src="/ballers/crest.webp" alt="" width={44} height={49} />
          <span className={s.topBrandName}>{CLUB.name}</span>
        </a>
        <nav aria-label="Ballers 19 FC" className={s.topNav}>
          <a href="#kit">Kit</a>
          <a href="#squad">Squad</a>
          <a href="#fixtures">Fixtures</a>
          <a href="#partners">Partners</a>
        </nav>
      </header>

      {/* Hero */}
      <section className={s.hero} aria-labelledby="b-title">
        <Image className={s.heroImg} src="/ballers/same-corner.webp" alt="" fill priority sizes="100vw" />
        <div className={s.heroShade} />
        <div className={s.heroInner}>
          <p className={s.eyebrow}>
            {CLUB.league}, <span>{CLUB.season}</span>
          </p>
          <h1 id="b-title" className={s.wordmark}>
            Ballers <span className={s.nineteen}>19 FC</span>
          </h1>
          <p className={s.heroLine}>Back for more.</p>
          <div className={s.heroActions}>
            <a className={s.btn} href="#kit">See the new kit</a>
            <a className={s.btnGhost} href="#fixtures">Fixtures</a>
          </div>
        </div>
        <Image className={s.heroCrest} src="/ballers/crest.webp" alt={`${CLUB.crestName} crest: ${CLUB.motto}, est. ${CLUB.established}`} width={483} height={537} priority />
      </section>

      {/* Intro */}
      <section className={`${s.band} ${s.cream}`}>
        <div className={s.wrap}>
          <p className={s.script}>Good to be back.</p>
          <p className={s.lead}>
            {CLUB.name} returns for {CLUB.season} of the {CLUB.league} with a new kit, the same corner and the same spirit.
            {" "}{CLUB.motto}, est. {CLUB.established}.
          </p>
        </div>
      </section>

      {/* Kit */}
      <section id="kit" className={`${s.band} ${s.navy}`} aria-labelledby="kit-h">
        <div className={s.wrap}>
          <p className={s.kicker}>The new kit</p>
          <h2 id="kit-h" className={s.h2}>Look closer.</h2>
          <p className={s.copy}>Royal blue and white, with Hypnotic Scents on the front and the Kayondo Ronnie Jr Foundation on the back.</p>
          <Gallery posters={KIT_POSTERS} />
          {KIT_INTEREST_OPEN && (
            <div className={s.kitBox} id="replica-kit">
              <h3 className={s.kitTitle}>Want the shirt?</h3>
              <p className={s.copy}>Leave your size and number and the club will contact you when replica kit orders open.</p>
              <KitInterest club={CLUB.name} privacyHref={`${flame}/privacy`} />
            </div>
          )}
        </div>
      </section>

      {/* Squad */}
      <section id="squad" className={`${s.band} ${s.cream}`} aria-labelledby="squad-h">
        <div className={s.wrap}>
          <p className={s.kicker}>The squad</p>
          <h2 id="squad-h" className={s.h2}>{CLUB.motto}.</h2>
          <p className={s.copy}>Players and fans, one team. Same corner, good company.</p>
          <Gallery posters={SQUAD_POSTERS} />
        </div>
      </section>

      {/* Last season */}
      <section id="last-season" className={`${s.band} ${s.navy}`} aria-labelledby="ls-h">
        <div className={s.wrap}>
          <p className={s.kicker}>Last season</p>
          <h2 id="ls-h" className={s.h2}>The story so far.</h2>
          <p className={s.copy}>Moments from last season in the {CLUB.league}, the season Flame Connect first joined the club.</p>
        </div>
        <ul className={s.reel} aria-label="Photos from last season">
          {LAST_SEASON_PHOTOS.map((ph, i) => (
            <li key={ph.src} className={i === 0 ? s.reelLead : undefined}>
              <a href={ph.src} target="_blank" rel="noopener">
                <Image src={ph.src} alt={ph.alt} width={ph.width} height={ph.height} sizes="(min-width: 64rem) 33vw, 82vw" />
              </a>
            </li>
          ))}
        </ul>
        <p className={`${s.wrap} ${s.credit}`}>Photos: {CLUB.league}</p>
      </section>

      {/* Campaign */}
      <section className={`${s.band} ${s.navy}`} aria-labelledby="campaign-h">
        <div className={s.wrap}>
          <p className={s.kicker}>Season 6 campaign</p>
          <h2 id="campaign-h" className={s.h2}>Say less.</h2>
          <Gallery posters={CAMPAIGN_POSTERS} />
        </div>
      </section>

      {/* Fixtures */}
      <section id="fixtures" className={`${s.band} ${s.cream}`} aria-labelledby="fx-h">
        <div className={s.wrap}>
          <p className={s.kicker}>{CLUB.league}, {CLUB.season}</p>
          <h2 id="fx-h" className={s.h2}>Fixtures and results</h2>
          {FIXTURES.length === 0 ? (
            <div className={s.empty}>
              <p>The Season 6 schedule will be posted here as soon as the league releases it.</p>
              <a className={s.btn} href={share} target="_blank" rel="noopener noreferrer">Share the club on WhatsApp</a>
            </div>
          ) : (
            <div className={s.tables}>
              <MatchCentre
                fixtures={FIXTURES}
                sponsors={SPONSORS}
                club={CLUB.name}
                league={CLUB.league}
                season={CLUB.season}
                origin={BALLERS_ORIGIN}
              />
              {upcoming.length > 0 && (
                <table className={s.table}>
                  <caption>Coming up</caption>
                  <thead><tr><th scope="col">Date</th><th scope="col">Opponent</th><th scope="col">Venue</th></tr></thead>
                  <tbody>
                    {upcoming.map((f) => (
                      <tr key={f.date + f.opponent}><td>{formatDay(f)}{f.time ? `, ${f.time}` : ""}</td><td>{f.home ? "vs" : "at"} {f.opponent}</td><td>{f.venue ?? "To be confirmed"}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
              {played.length > 0 && (
                <table className={s.table}>
                  <caption>Results</caption>
                  <thead><tr><th scope="col">Date</th><th scope="col">Opponent</th><th scope="col">Score</th></tr></thead>
                  <tbody>
                    {played.map((f) => (
                      <tr key={f.date + f.opponent}><td>{formatDay(f)}</td><td>{f.home ? "vs" : "at"} {f.opponent}</td><td>{f.score}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
              <p className={s.feed}>
                <a href={`${BALLERS_ORIGIN.replace(/^https:/, "webcal:")}/ballers/season.ics`}>Subscribe to the season calendar</a>
                <span>
                  Apple Calendar and Outlook stay up to date as fixtures are added. In Google Calendar, choose Other calendars, From URL, and paste {BALLERS_ORIGIN}/ballers/season.ics
                </span>
              </p>
            </div>
          )}
        </div>
      </section>

      {albums.length > 0 && (
        <section id="photos" className={`${s.band} ${s.navy}`} aria-labelledby="ph-h">
          <div className={s.wrap}>
            <p className={s.kicker}>Matchday photos</p>
            <h2 id="ph-h" className={s.h2}>From the touchline.</h2>
            {albums.map((f) => (
              <div key={f.date + f.opponent} className={s.album}>
                <h3 className={s.albumTitle}>
                  {f.home ? "vs" : "at"} {f.opponent} <span>{formatDay(f)}, {f.score}</span>
                </h3>
                <ul className={s.albumGrid}>
                  {f.photos!.map((ph) => (
                    <li key={ph.src}>
                      <a href={ph.src} target="_blank" rel="noopener">
                        <Image src={ph.src} alt={ph.alt} width={600} height={600} sizes="(min-width: 48rem) 25vw, 50vw" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Partners */}
      <section id="partners" className={`${s.band} ${s.paper}`} aria-labelledby="pt-h">
        <div className={s.wrap}>
          <p className={s.kicker}>Partners</p>
          <h2 id="pt-h" className={s.h2}>Good company.</h2>
          <ul className={s.partners}>
            {SPONSORS.map((sp) => (
              <li key={sp.name} className={s.partner}>
                <Image src={sp.logo} alt={`${sp.name} logo`} width={sp.width} height={sp.height} />
                <b>{sp.name}</b>
                <span>{sp.role}</span>
                {sp.about && <p className={s.partnerAbout}>{sp.about}</p>}
                {sp.url && (
                  <a className={s.partnerLink} href={`/ballers/go/${sp.slug}`} aria-label={`Visit ${sp.name}`}>
                    Visit
                  </a>
                )}
              </li>
            ))}
            <li className={s.partner}>
              <Image src="/brand/flame-connect-logo.png" alt="Flame Connect logo" width={160} height={63} />
              <b>Flame Connect</b>
              <span>Digital partner</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Flame Connect */}
      <section className={`${s.band} ${s.flame}`} aria-labelledby="fc-h">
        <div className={`${s.wrap} ${s.flameGrid}`}>
          <div>
            <p className={s.kicker}>Digital partner</p>
            <h2 id="fc-h" className={s.h2}>Powered by Flame Connect</h2>
            <p className={s.copy}>
              Flame Connect is an AI Centre of Change in Kampala, helping African organisations put AI and digital tools to work.
              We are proud to stand with {CLUB.name} for a second season, and we built this site for the club.
            </p>
            <div className={s.heroActions}>
              <a className={s.btn} href={`${flame}/assessment`}>Take the free AI assessment</a>
              <a className={s.btnGhost} href={flame}>Visit Flame Connect</a>
            </div>
          </div>
          <Image src="/brand/flame-connect-logo.png" alt="" width={320} height={126} className={s.flameLogo} />
        </div>
      </section>

      {/* Get involved */}
      <section className={`${s.band} ${s.cream}`} aria-labelledby="gi-h">
        <div className={`${s.wrap} ${s.involved}`}>
          <div>
            <h2 id="gi-h" className={s.h2}>Back the club</h2>
            <p className={s.copy}>Share the season with friends, or put your brand on the kit next season.</p>
          </div>
          <div className={s.heroActions}>
            <a className={s.btn} href={share} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
            {sponsorChat && <a className={s.btnDark} href={sponsorChat} target="_blank" rel="noopener noreferrer">Sponsor the club</a>}
          </div>
        </div>
      </section>

      <footer className={s.foot}>
        <Image src="/ballers/crest.webp" alt="" width={56} height={62} />
        <p>
          {CLUB.name} · {CLUB.motto} · Est. {CLUB.established}
        </p>
        <p className={s.footSmall}>
          Site by <a href={flame}>Flame Connect</a> · <a href={`${flame}/privacy`}>Privacy</a>
        </p>
      </footer>
    </div>
  );
}
