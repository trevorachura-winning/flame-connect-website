"use client";

import { useEffect, useState } from "react";
import type { Fixture, Sponsor } from "../../content/ballers";
import {
  fixtureId,
  form,
  formatKickoff,
  googleCalendarUrl,
  icsFor,
  kickoff,
  latestResult,
  mapsUrl,
  matchTitle,
  nextFixture,
} from "../../lib/ballers-match";
import { drawMatchCard } from "./shareCard";
import { PotmVote } from "./PotmVote";
import s from "../../styles/ballers.module.css";

type Props = {
  fixtures: Fixture[];
  sponsors: Sponsor[];
  club: string;
  league: string;
  season: string;
  origin: string;
};

function useCountdown(targetMs: number | null) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (targetMs === null) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, [targetMs]);
  if (targetMs === null || now === null) return null;
  const ms = targetMs - now;
  if (ms <= -3 * 3_600_000) return { live: true as const, over: true };
  if (ms <= 0) return { live: true as const, over: false };
  const mins = Math.floor(ms / 60_000);
  return { live: false as const, over: false, d: Math.floor(mins / 1440), h: Math.floor((mins % 1440) / 60), m: mins % 60 };
}

function downloadIcs(f: Fixture, club: string, origin: string) {
  const text = icsFor([f], club, origin, club);
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fixtureId(f)}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function ShareButton({ fixture, props }: { fixture: Fixture; props: Props }) {
  const [state, setState] = useState<"idle" | "busy" | "saved" | "error">("idle");
  const host = new URL(props.origin).host;
  const text = fixture.score
    ? `Full time: ${matchTitle(fixture, props.club)}, ${props.club} ${fixture.score}. ${props.origin}`
    : `Matchday: ${matchTitle(fixture, props.club)}, ${formatKickoff(fixture)}. ${props.origin}`;

  async function share() {
    setState("busy");
    try {
      const blob = await drawMatchCard({ fixture, club: props.club, league: props.league, season: props.season, host, sponsors: props.sponsors });
      const file = new File([blob], `ballers-${fixtureId(fixture)}.jpg`, { type: "image/jpeg" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text });
          setState("idle");
          return;
        } catch (e) {
          if ((e as DOMException)?.name === "AbortError") {
            setState("idle");
            return;
          }
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setState("saved");
    } catch {
      setState("error");
    }
  }

  return (
    <>
      <button type="button" className={s.btn} onClick={share} disabled={state === "busy"}>
        {state === "busy" ? "Making the card…" : fixture.score ? "Share the result card" : "Share the matchday card"}
      </button>
      <span className={s.mcStatus} role="status" aria-live="polite">
        {state === "saved" && "Card saved to your downloads. Post it to your Status."}
        {state === "error" && "Sorry, the card could not be made on this device."}
      </span>
    </>
  );
}

export function MatchCentre(props: Props) {
  const { fixtures, club, origin } = props;
  const next = nextFixture(fixtures);
  const last = latestResult(fixtures);
  const recent = form(fixtures);
  const target = next && next.time ? kickoff(next).getTime() : null;
  const cd = useCountdown(target);

  if (!next && !last) return null;

  return (
    <div className={s.mc}>
      {next && (
        <article className={s.mcCard} aria-labelledby="mc-next">
          <p className={s.mcLabel}>Next match</p>
          <h3 id="mc-next" className={s.mcTitle}>
            {next.home ? "vs" : "at"} {next.opponent}
          </h3>
          <p className={s.mcMeta}>{formatKickoff(next)}</p>
          <p className={s.mcMeta}>{next.venue ?? "Venue to be confirmed"}</p>
          {cd && (
            <p className={s.mcCount} aria-live="off">
              {cd.live ? (
                cd.over ? "Result to follow." : "It's matchday. Kick-off time has arrived."
              ) : (
                <>
                  <b>{cd.d}</b> <small>days</small> <b>{cd.h}</b> <small>hrs</small> <b>{cd.m}</b> <small>mins</small>
                </>
              )}
            </p>
          )}
          <div className={s.mcActions}>
            <ShareButton fixture={next} props={props} />
            <a className={s.btnLight} href={googleCalendarUrl(next, club, origin)} target="_blank" rel="noopener noreferrer">
              Google Calendar
            </a>
            <button type="button" className={s.btnLight} onClick={() => downloadIcs(next, club, origin)}>
              Apple or Outlook
            </button>
            {next.venue && (
              <a className={s.btnLight} href={mapsUrl(next.venue)} target="_blank" rel="noopener noreferrer">
                Directions
              </a>
            )}
          </div>
        </article>
      )}
      {last && (
        <article className={`${s.mcCard} ${s.mcResult}`} aria-labelledby="mc-last">
          <p className={s.mcLabel}>Latest result</p>
          <h3 id="mc-last" className={s.mcTitle}>
            {club} {last.score}
          </h3>
          <p className={s.mcMeta}>
            {last.home ? "vs" : "at"} {last.opponent}, {formatKickoff(last).split(",").slice(0, 2).join(",")}
          </p>
          {last.note && <p className={s.mcNote}>{last.note}</p>}
          {last.playerOfTheMatch ? (
            <p className={s.potm}>
              <span>Player of the match</span> <b>No. {last.playerOfTheMatch}</b>
            </p>
          ) : (
            last.votingOpen && <PotmVote matchId={fixtureId(last)} matchLabel={`${matchTitle(last, club)}, ${last.date}`} />
          )}
          {recent.length > 1 && (
            <p className={s.mcForm} aria-label={`Recent form, oldest first: ${recent.join(", ")}`}>
              <span>Form</span>
              {recent.map((o, i) => (
                <i key={i} data-o={o}>{o}</i>
              ))}
            </p>
          )}
          <div className={s.mcActions}>
            <ShareButton fixture={last} props={props} />
          </div>
        </article>
      )}
    </div>
  );
}
