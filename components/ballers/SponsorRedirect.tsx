"use client";

import { useEffect } from "react";

/** Moves on after a short pause, so the analytics page view is recorded first. */
export function SponsorRedirect({ to }: { to: string }) {
  useEffect(() => {
    const t = window.setTimeout(() => window.location.replace(to), 700);
    return () => window.clearTimeout(t);
  }, [to]);
  return null;
}
