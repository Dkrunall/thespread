import type { NextConfig } from "next";
import path from "path";

const nextConfig: any = {
  images: {
    // Serve images as they are. Resizing on request overloaded the Hostinger server,
    // and while it recovered the page's scripts failed to load, so nothing was clickable.
    // The files in public/ are already web-sized.
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com" }],
  },
  env: {
    // Changes with every build; an open staff dashboard reloads itself when it sees a new one.
    // Set once and reused: the build loads this file more than once, and each load must agree.
    DASHBOARD_BUILD: (process.env.DASHBOARD_BUILD ||= String(Date.now())),
  },
  async redirects() {
    return [
      {
        // One address for the whole site: www.thedailyspread.ae -> thedailyspread.ae (keeps the path).
        source: "/:path*",
        has: [{ type: "host", value: "www.thedailyspread.ae" }],
        destination: "https://thedailyspread.ae/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // Open pages ask this every minute whether there is a new version; never cache it.
        source: "/api/site-version",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
      {
        // The staff dashboard holds customer details: never cache it anywhere, never index it.
        source: "/dashboard/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
  turbopack: {
    // Set explicit root to this project folder
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
