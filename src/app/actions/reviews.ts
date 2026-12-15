"use server";

import { getCatalog } from "@/lib/catalog";
import { createReview } from "@/lib/reviews";

export type ReviewFormState = { ok: boolean; message: string } | null;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Handles the "Write a review" form on a product page. */
export async function submitReview(_prev: ReviewFormState, form: FormData): Promise<ReviewFormState> {
  // Bots fill every field, people never see this one.
  if (String(form.get("website") ?? "")) return { ok: true, message: "Thanks! Your review is in." };

  const handle = String(form.get("product") ?? "");
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  const email = String(form.get("email") ?? "").trim().slice(0, 200);
  const rating = Number(form.get("rating"));
  const title = String(form.get("title") ?? "").trim().slice(0, 120);
  const body = String(form.get("body") ?? "").trim().slice(0, 3000);

  if (!(rating >= 1 && rating <= 5)) return { ok: false, message: "Pick a star rating." };
  if (!name) return { ok: false, message: "Add your name." };
  if (!EMAIL.test(email)) return { ok: false, message: "Add a valid email so we can confirm your review." };
  if (body.length < 5) return { ok: false, message: "Tell us a little more in your review." };

  const product = (await getCatalog()).find((p) => p.id === handle);
  if (!product?.shopifyId) return { ok: false, message: "Something went wrong. Please try again." };

  try {
    const sent = await createReview({ productId: product.shopifyId, name, email, rating: Math.round(rating), title, body });
    if (!sent) return { ok: false, message: "We couldn't send your review just now. Please try again." };
  } catch {
    return { ok: false, message: "We couldn't send your review just now. Please try again." };
  }
  return { ok: true, message: "Thanks! Your review is in. It will appear here once it's checked." };
}
