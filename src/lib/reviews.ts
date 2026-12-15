import "server-only";

/**
 * Product reviews from Judge.me (https://judge.me/api/docs).
 * Needs JUDGEME_API_TOKEN (the private API token from Judge.me) in the environment;
 * without it the site shows no reviews section at all.
 */
const API = "https://api.judge.me/api/v1";
const token = process.env.JUDGEME_API_TOKEN;
export const shopDomain = process.env.SHOPIFY_STORE_DOMAIN;
export const reviewsEnabled = Boolean(token && shopDomain);

export type Review = {
  id: number;
  rating: number;
  title: string;
  body: string;
  /** Shown name: first name and last initial, e.g. "Sara K." */
  name: string;
  date: string;
  verified: boolean;
  pictures: string[];
  productHandle: string;
};

type RawReview = {
  id: number;
  rating: number;
  title?: string | null;
  body?: string | null;
  product_handle?: string | null;
  reviewer?: { name?: string | null };
  curated?: "not-yet" | "ok" | "spam";
  hidden?: boolean;
  verified_buyer?: boolean;
  created_at: string;
  pictures?: { hidden?: boolean; urls?: { compact?: string; huge?: string; original?: string } }[];
};

/** "Sara Khan" -> "Sara K." (never the full surname). */
function shortName(name?: string | null) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A happy customer";
  return parts.length === 1 ? parts[0] : `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

/**
 * Every published review in the store, newest first, cached for 10 minutes.
 * Judge.me's list needs its own internal product IDs, so we fetch the store's reviews
 * once and match them to products by Shopify handle.
 */
async function allReviews(): Promise<Review[]> {
  if (!reviewsEnabled) return [];
  const out: Review[] = [];
  try {
    for (let page = 1; page <= 20; page++) {
      const url = `${API}/reviews?shop_domain=${encodeURIComponent(shopDomain!)}&per_page=100&page=${page}`;
      const res = await fetch(url, { headers: { "X-Api-Token": token! }, next: { revalidate: 600, tags: ["reviews"] } });
      if (!res.ok) break;
      const { reviews = [] } = (await res.json()) as { reviews?: RawReview[] };
      for (const r of reviews) {
        // Only reviews the store has published ("ok"); the API also returns pending and hidden ones.
        const handle = r.product_handle;
        if (r.curated !== "ok" || r.hidden || !handle) continue;
        out.push({
          id: r.id,
          rating: Math.max(1, Math.min(5, Math.round(r.rating))),
          title: (r.title ?? "").trim(),
          body: (r.body ?? "").trim(),
          name: shortName(r.reviewer?.name),
          date: r.created_at,
          verified: Boolean(r.verified_buyer),
          pictures: (r.pictures ?? []).filter((p) => !p.hidden).flatMap((p) => p.urls?.compact ?? p.urls?.huge ?? p.urls?.original ?? []),
          productHandle: handle,
        });
      }
      if (reviews.length < 100) break;
    }
  } catch {
    return out;
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

/** Published reviews and the star summary for one product (by Shopify handle). */
export async function getProductReviews(handle: string) {
  const reviews = (await allReviews()).filter((r) => r.productHandle === handle);
  const count = reviews.length;
  const average = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
  return { reviews, count, average };
}

/** Sends a new review to Judge.me. It shows on the site once the store publishes it. */
export async function createReview(input: {
  productId: number;
  name: string;
  email: string;
  rating: number;
  title: string;
  body: string;
}) {
  if (!reviewsEnabled) return false;
  const res = await fetch(`${API}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      shop_domain: shopDomain,
      platform: "shopify",
      id: input.productId,
      name: input.name,
      email: input.email,
      rating: input.rating,
      title: input.title,
      body: input.body,
      reviewer_name_format: "last_initial",
    }),
    cache: "no-store",
  });
  return res.ok;
}
