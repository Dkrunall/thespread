/**
 * The Butter Club: Instagram videos shown on the homepage.
 *
 * To add a video, paste its Instagram link (a reel or post, e.g.
 * "https://www.instagram.com/reel/ABC123xyz/") into `url`. Cards with an empty
 * `url` show the flavour's photo with a "video coming soon" note.
 * `productId` picks the flavour the card links to and the photo it falls back on.
 */
export const INSTAGRAM_PROFILE = ""; // e.g. "https://www.instagram.com/thedailyspread/"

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
