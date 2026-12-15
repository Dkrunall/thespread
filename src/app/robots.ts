import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/seo";

/** Search engines and AI assistants may read the shop; private pages stay out. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: [
        "*",
        "Googlebot",
        "Bingbot",
        "GPTBot",
        "OAI-SearchBot",
        "ChatGPT-User",
        "PerplexityBot",
        "Perplexity-User",
        "ClaudeBot",
        "Claude-SearchBot",
        "Google-Extended",
        "Applebot-Extended",
      ],
      allow: "/",
      disallow: ["/account", "/cart", "/checkout", "/dashboard", "/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
