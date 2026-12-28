import { NextResponse, type NextRequest } from "next/server";

/**
 * staging.flameconnect.tech is the public review copy (git branch "staging").
 * It sends noindex so it never competes with www in search results.
 *
 * The pre-launch countdown gate that lived here was removed after the site
 * launched on Fri 20 Nov 2026 at 12:00 EAT.
 */
const STAGING_HOSTS = new Set(["staging.flameconnect.tech"]);
/** Ballers 19 FC microsite: its subdomain serves the /ballers page. */
const BALLERS_HOSTS = new Set(["ballers.flameconnect.tech"]);

export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") || "").toLowerCase().split(":")[0];
  const { pathname } = request.nextUrl;
  let res: NextResponse;
  if (BALLERS_HOSTS.has(host) && !pathname.startsWith("/ballers")) {
    // The subdomain is a single page: "/" shows /ballers, anything else goes home.
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/ballers" : "/";
    res = pathname === "/" ? NextResponse.rewrite(url) : NextResponse.redirect(url);
  } else {
    res = NextResponse.next();
  }
  if (STAGING_HOSTS.has(host)) res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return res;
}

export const config = {
  // Pages only: static assets and Next internals need no header.
  matcher: ["/((?!_next/|_vercel/|tech-lines/|tech-pointer/|brand/|team/|images/|seasonal/|ballers/|icon\\.png|favicon\\.ico).*)"],
};
