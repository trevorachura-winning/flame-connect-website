"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Hides the Flame Connect header, footer and helpers on the Ballers 19 FC
 * microsite (ballers.flameconnect.tech, or /ballers on the main site). The
 * host is read during the first client render so the server and client agree.
 */
export function MainSiteOnly({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "";
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  if (pathname.startsWith("/ballers") || host.startsWith("ballers.")) return null;
  return <>{children}</>;
}
