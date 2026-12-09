import type { NextRequest } from "next/server";

/**
 * Public origin of the site; must match the URLs registered in Shopify's Customer Account API settings.
 * Behind Hostinger's proxy the request's own origin is the internal one (https://0.0.0.0:3000),
 * so production uses SITE_URL or the live domain instead.
 */
export function siteOrigin(req: NextRequest) {
  if (process.env.SITE_URL) return process.env.SITE_URL;
  if (process.env.NODE_ENV === "production") return "https://thedailyspread.ae";
  return req.nextUrl.origin;
}
