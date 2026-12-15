/**
 * The Butter Club: Instagram posts shown on the homepage.
 *
 * LIVE FEED: paste the feed URL from behold.so (Feeds > your feed > JSON feed URL,
 * e.g. "https://feeds.behold.so/AbC123...") into BEHOLD_FEED_URL. The section then
 * shows your latest posts and reels, refreshed every 10 minutes. The list below is
 * only used while that is empty or the feed can't be reached.
 *
 * To add a video, paste its Instagram link (a reel or post, e.g.
 * "https://www.instagram.com/reel/ABC123xyz/") into `url`. Cards with an empty
 * `url` show the flavour's photo with a "video coming soon" note.
 * `productId` picks the flavour the card links to and the photo it falls back on.
 */
export const BEHOLD_FEED_URL = "https://feeds.behold.so/rKL4Z5gcfc6k1YJj26zP";

/** How many feed posts to show. */
export const FEED_POSTS = 6;

export const INSTAGRAM_PROFILE = "https://www.instagram.com/thedailyspread_dubai/";

export const clubVideos: { url: string; title: string; productId: string }[] = [
  { url: "", title: "Saffron honey drizzle", productId: "saffron-honey" },
  { url: "", title: "Karak chai moment", productId: "karak-chai" },
  { url: "", title: "Zesty Thai sizzle", productId: "spicy-thai" },
  { url: "", title: "Chocolate hazelnut swirl", productId: "chocolate-hazelnut" },
];

/** Turns an Instagram post or reel link into its embeddable player address. */
export function instagramEmbed(url: string) {
  const m = url.match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/);
  if (!m) return null;
  return `https://www.instagram.com/${m[1] === "reels" ? "reel" : m[1]}/${m[2]}/embed`;
}
