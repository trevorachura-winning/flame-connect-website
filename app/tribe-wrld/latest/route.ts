/**
 * Newest long videos from THE TriBE WRLD, read from YouTube's public channel feed.
 * The Tribe WRLD page uses it so new uploads appear without a redeploy.
 * Refreshed at most every 10 minutes; an empty list tells the page to keep its built-in videos.
 */
export const dynamic = "force-static";
export const revalidate = 600;

// "UULF" + channel id = the channel's long uploads, without Shorts.
const FEED = "https://www.youtube.com/feeds/videos.xml?playlist_id=UULFyFEXLk3vpJVyGlPXkVTb_g";

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" };
const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, e: string) => ENTITIES[e]);

export async function GET() {
  let videos: { id: string; title: string; views: number }[] = [];
  try {
    const res = await fetch(FEED, { signal: AbortSignal.timeout(8000), next: { revalidate: 600 } });
    if (res.ok) {
      const xml = await res.text();
      videos = xml.split("<entry>").slice(1).flatMap((entry) => {
        const id = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
        const title = entry.match(/<title>([^<]+)<\/title>/)?.[1];
        const views = Number(entry.match(/<media:statistics views="(\d+)"/)?.[1] ?? 0);
        return id && title ? [{ id, title: decode(title), views }] : [];
      });
    }
  } catch {
    // YouTube is unreachable: fall through with an empty list.
  }
  return Response.json({ videos });
}
