"use client";

import { useState } from "react";
import { KIT_SIZES } from "../../content/ballers";
import { submitBallersKitInterest } from "../../lib/assessment-submit";
import s from "../../styles/ballers.module.css";

/**
 * Replica kit interest list. No payment and no order: fans leave a size and
 * a way to reach them, and the club follows up when orders open.
 */
export function KitInterest({ club, privacyHref }: { club: string; privacyHref: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    setState("sending");
    const ok = await submitBallersKitInterest({
      name: String(d.get("name") ?? "").trim(),
      phone: String(d.get("phone") ?? "").trim(),
      shirt: String(d.get("shirt") ?? ""),
      size: String(d.get("size") ?? ""),
      quantity: String(d.get("quantity") ?? "1"),
      consent: "Yes: contact me about replica kit orders",
    });
    setState(ok ? "done" : "error");
  }

  if (state === "done") {
    return (
      <p className={s.kitDone} role="status">
        You are on the list. The club will contact you when replica kit orders open.
      </p>
    );
  }

  return (
    <form className={s.kitForm} onSubmit={send} noValidate={false}>
      <label>
        Your name
        <input name="name" required autoComplete="name" maxLength={80} />
      </label>
      <label>
        Phone or WhatsApp number
        <input name="phone" required type="tel" autoComplete="tel" inputMode="tel" pattern="[0-9+ ]{9,16}" maxLength={16} />
      </label>
      <div className={s.kitRow}>
        <label>
          Shirt
          <select name="shirt" defaultValue="Home">
            <option>Home</option>
            <option>Away</option>
            <option>Both</option>
          </select>
        </label>
        <label>
          Size
          <select name="size" defaultValue="L">
            {KIT_SIZES.map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
        </label>
        <label>
          How many
          <select name="quantity" defaultValue="1">
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <label className={s.kitConsent}>
        <input type="checkbox" name="consent" required />
        <span>
          {club} and Flame Connect may contact me about replica kit orders. No payment is taken now. See our{" "}
          <a href={privacyHref}>privacy notice</a>.
        </span>
      </label>
      <button type="submit" className={s.btn} disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Add me to the list"}
      </button>
      {state === "error" && (
        <p className={s.voteErr} role="alert">
          Sorry, that did not go through. Please try again.
        </p>
      )}
    </form>
  );
}
