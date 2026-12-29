"use client";

import { useEffect, useState } from "react";
import { submitBallersVote } from "../../lib/assessment-submit";
import s from "../../styles/ballers.module.css";

/**
 * Player of the match vote by shirt number (the site publishes no player
 * names). One vote per match per device, remembered in this browser only.
 * Votes reach the Flame Connect inbox; the winner is posted on the site.
 */
export function PotmVote({ matchId, matchLabel }: { matchId: string; matchLabel: string }) {
  const key = `ballers-vote-${matchId}`;
  const [num, setNum] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "already" | "error">("idle");

  useEffect(() => {
    try {
      if (window.localStorage.getItem(key)) setState("already");
    } catch {
      /* storage unavailable: allow the vote */
    }
  }, [key]);

  const valid = /^\d{1,2}$/.test(num) && Number(num) >= 1;

  async function vote(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || state === "sending") return;
    setState("sending");
    const ok = await submitBallersVote({ match: matchLabel, shirtNumber: String(Number(num)) });
    if (!ok) {
      setState("error");
      return;
    }
    try {
      window.localStorage.setItem(key, String(Number(num)));
    } catch {
      /* ignore */
    }
    setState("done");
  }

  if (state === "done" || state === "already") {
    return (
      <p className={s.voteDone} role="status">
        Thanks for voting. The player of the match will be posted here once voting closes.
      </p>
    );
  }

  return (
    <form className={s.vote} onSubmit={vote} aria-labelledby={`${key}-h`}>
      <p id={`${key}-h`} className={s.voteHead}>Player of the match</p>
      <label htmlFor={`${key}-n`}>Vote by shirt number</label>
      <div className={s.voteRow}>
        <input
          id={`${key}-n`}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={2}
          autoComplete="off"
          placeholder="No."
          value={num}
          onChange={(e) => setNum(e.target.value.replace(/\D/g, "").slice(0, 2))}
        />
        <button type="submit" className={s.btn} disabled={!valid || state === "sending"}>
          {state === "sending" ? "Sending…" : "Vote"}
        </button>
      </div>
      {state === "error" && (
        <p className={s.voteErr} role="alert">
          Sorry, your vote did not go through. Please try again.
        </p>
      )}
    </form>
  );
}
