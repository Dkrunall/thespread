import { BEHOLD_FEED_URL, FEED_POSTS } from "@/data/butter-club";

/** One Instagram post, trimmed to what the page needs. */
export type InstaPost = {
  id: string;
  permalink: string;
  image: string;
  width: number;
  height: number;
  caption: string;
  isVideo: boolean;
};

type Size = { mediaUrl?: string; width?: number; height?: number };
type BeholdPost = {
  id: string;
  permalink: string;
  mediaType?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
  isReel?: boolean;
  caption?: string;
  prunedCaption?: string;
  sizes?: { small?: Size; medium?: Size; large?: Size; full?: Size };
};

/** Latest posts from the Behold feed, or [] when it isn't set up or can't be reached. */
export async function getInstagramPosts(): Promise<InstaPost[]> {
  if (!BEHOLD_FEED_URL) return [];
  try {
    const res = await fetch(BEHOLD_FEED_URL, { next: { revalidate: 600, tags: ["instagram"] } });
    if (!res.ok) return [];
    const data: unknown = await res.json();
    // Behold's current feeds wrap posts in { posts: [...] }; older ones are a bare array.
    const posts = (Array.isArray(data) ? data : (data as { posts?: unknown }).posts) as BeholdPost[] | undefined;
    if (!Array.isArray(posts)) return [];
    return posts.slice(0, FEED_POSTS).flatMap((p) => {
      const size = p.sizes?.medium ?? p.sizes?.large ?? p.sizes?.full;
      const isVideo = p.mediaType === "VIDEO" || !!p.isReel;
      const image = size?.mediaUrl ?? (isVideo ? p.thumbnailUrl : p.mediaUrl);
      if (!image || !p.permalink) return [];
      return [
        {
          id: p.id,
          permalink: p.permalink,
          image,
          width: size?.width ?? 800,
          height: size?.height ?? 1000,
          caption: (p.prunedCaption ?? p.caption ?? "").split("\n")[0].trim(),
          isVideo,
        },
      ];
    });
  } catch {
    return [];
  }
}
