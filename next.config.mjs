/** @type {import('next').NextConfig} */
const isExport = process.env.NEXT_OUTPUT === "export";

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // NEXT_OUTPUT=export produces a fully static demo build in out/ (no server needed
  // beyond any static file host; /api routes are excluded by scripts/build-static.mjs).
  ...(isExport ? { output: "export", trailingSlash: true } : {}),
  // Preview/sandbox hosts allowed to talk to the dev server (Next 15 dev-origin protection).
  allowedDevOrigins: ["*.e2b.app", "*.arena.ai", "*.arena-ai.com"],
  images: {
    ...(isExport ? { unoptimized: true } : {}),
    formats: ["image/avif", "image/webp"],
    deviceSizes: [320, 420, 640, 768, 1024, 1280, 1600],
  },
  // Website-only release: the old /sign-in page is retired. Keep old links
  // and bookmarks useful instead of 404ing (redirects are not available in
  // static-export mode, where /sign-in simply no longer exists).
  async redirects() {
    if (isExport) return [];
    return [
      { source: "/sign-in", destination: "/products", permanent: false },
      // Launch line-up (Nov 2026): one flagship product. Retired product pages,
      // the Flame OS platform page and the community page point somewhere useful.
      // Two products (Flame OS, Flame Academy). Former tool pages fold into
      // Flame OS; the community/clubs idea now lives in Flame Academy.
      { source: "/products/:slug(flame-sales|flame-lens|flame-reach|flame-forge|flame-impact)", destination: "/products/flame-os", permanent: false },
      { source: "/products/flame-ready", destination: "/products", permanent: false },
      { source: "/flame-os", destination: "/products/flame-os", permanent: false },
      { source: "/community", destination: "/products/flame-academy", permanent: false },
      // Nov 2026: Resources became Insights. Keep old links and rankings.
      { source: "/resources", destination: "/insights", permanent: true },
      { source: "/resources/:slug", destination: "/insights/:slug", permanent: true },
    ];
  },
  // Tribe WRLD microsite: a self-contained page in public/tribe-wrld, outside the Flame layout.
  async rewrites() {
    if (isExport) return [];
    return [{ source: "/tribe-wrld", destination: "/tribe-wrld/index.html" }];
  },
  async headers() {
    if (isExport) return [];
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            // Frame-ancestors supersedes X-Frame-Options in modern browsers: deny
            // third-party framing while explicitly allowing the Arena/E2B live
            // preview hosts to embed the site (otherwise the preview renders blank).
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'self' https://*.arena.ai https://*.arena-ai.com https://*.e2b.app",
          },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
