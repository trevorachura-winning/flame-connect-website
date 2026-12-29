import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BALLERS_ORIGIN, SPONSORS } from "../../../../content/ballers";
import { sponsorUrl } from "../../../../lib/ballers-match";
import { SponsorRedirect } from "../../../../components/ballers/SponsorRedirect";
import s from "../../../../styles/ballers.module.css";

/**
 * Tracked sponsor hop. Each visit is a page view in the site's analytics
 * (/ballers/go/<slug>), which is how the club counts visits it sends to each
 * sponsor. The destination also carries utm tags for the sponsor's own stats.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return SPONSORS.map((sp) => ({ slug: sp.slug }));
}

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function Go({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sp = SPONSORS.find((x) => x.slug === slug);
  if (!sp) notFound();
  const to = sp.url ? sponsorUrl(sp.url, sp.slug) : null;
  return (
    <main className={s.goPage}>
      {to ? (
        <>
          <p>Taking you to {sp.name}…</p>
          <a className={s.btn} href={to} rel="noopener">Continue to {sp.name}</a>
          <SponsorRedirect to={to} />
        </>
      ) : (
        <>
          <p>{sp.name}&apos;s link is coming soon.</p>
          <a className={s.btn} href={`${BALLERS_ORIGIN}/#partners`}>Back to the club</a>
        </>
      )}
    </main>
  );
}
