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
  turbopack: {
    // Set explicit root to this project folder
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
