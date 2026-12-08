import type { NextConfig } from "next";
import path from "path";

const nextConfig: any = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com" }],
  },
  turbopack: {
    // Set explicit root to this project folder
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
