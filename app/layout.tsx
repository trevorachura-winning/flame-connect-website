import type { Metadata, Viewport } from "next";
import "@fontsource-variable/montserrat";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "./globals.css";
import "../styles/touch-targets.css";
import "../styles/tech-lines.css";
import "../styles/tech-pointer.css";
import "../styles/theme-navy.css";
import "../styles/festive.css";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { CursorHalo } from "../components/CursorHalo";
import { AssistantRobot } from "../components/assistant/AssistantRobot";
import { FestiveLayer } from "../components/seasonal/FestiveLayer";
import { MainSiteOnly } from "../components/MainSiteOnly";
import Script from "next/script";
import { JsonLd } from "../components/JsonLd";
import { SITE } from "../lib/site";
import { organizationJsonLd, websiteJsonLd } from "../lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.siteUrl),
  title: {
    default: "Flame Connect | Practical AI for African progress",
    template: "%s | Flame Connect",
  },
  description:
    "Flame Connect helps African businesses and communities use AI, digital communications and practical tools to improve decisions, workflows and growth.",
  applicationName: "Flame Connect",
  keywords: [
    "AI consulting Uganda",
    "AI for business Africa",
    "digital transformation Uganda",
    "responsible AI Africa",
    "AI readiness assessment",
  ],
  openGraph: {
    type: "website",
    siteName: "Flame Connect",
    locale: "en",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#07111F",
};

const RIBBON =
  process.env.NEXT_PUBLIC_RIBBON_DISABLED === "1"
    ? null
    : {
        text: "Flame OS and Flame Academy are launching soon.",
        href: "/products",
        linkText: "Get early access",
      };

const INTRO_SCRIPT = `(function(){var d=document.documentElement;try{var h=location.hostname,p=location.pathname;if(h.indexOf("ballers.")===0||p.indexOf("/ballers")===0||matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("fc-intro"))return;sessionStorage.setItem("fc-intro","1");d.classList.add("intro-on");var onKey=function(e){if(e.key==="Escape"||e.key==="Enter"||e.key===" ")skip()};var done=function(){d.classList.remove("intro-on","intro-out");document.removeEventListener("keydown",onKey)};var t=setTimeout(done,3050);var skip=function(){if(!d.classList.contains("intro-on"))return;clearTimeout(t);d.classList.add("intro-out");setTimeout(done,260)};document.addEventListener("keydown",onKey);document.addEventListener("click",function(e){var el=document.getElementById("fc-intro");if(el&&e.target instanceof Node&&el.contains(e.target))skip()})}catch(e){d.classList.remove("intro-on")}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {/* Logo intro switch. Runs before the overlay is parsed: plays once per
            visit on the main site, never on the Ballers site or for reduced motion. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <div id="fc-intro" className="fc-intro" aria-hidden="true">
          <div className="fc-intro__logo">
            <span className="fc-intro__glow" />
            <span className="fc-intro__spin">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/flame-connect-intro.webp" alt="" width={640} height={252} fetchPriority="high" />
            </span>
          </div>
          <p className="fc-intro__line">Digitizing Africa.</p>
          <span className="fc-intro__bar" />
        </div>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
        <MainSiteOnly>
          <Header ribbon={RIBBON} />
        </MainSiteOnly>
        <main id="main">{children}</main>
        <MainSiteOnly>
          <Footer />
          <CursorHalo />
          <AssistantRobot />
          <FestiveLayer />
        </MainSiteOnly>
        {/* Vercel Web Analytics (cookie-free, aggregate visits only). Served by
            Vercel at this path once Analytics is enabled on the project. */}
        <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
