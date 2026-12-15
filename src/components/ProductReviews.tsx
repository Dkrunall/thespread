import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import ReviewForm from "./ReviewForm";
import Stars from "./Stars";
import type { Review } from "@/lib/reviews";

const tilts = ["-rotate-1", "rotate-1", "-rotate-[0.6deg]", "rotate-[0.6deg]"];
const tapes = ["#87d1cc", "#f283ae", "#bdd39e", "#ffdf7e"];
const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Reviews section on a product page: summary, review notes and the "Write a review" form. */
export default function ProductReviews({
  handle,
  productName,
  reviews,
  average,
  count,
}: {
  handle: string;
  productName: string;
  reviews: Review[];
  average: number;
  count: number;
}) {
  return (
    <section id="reviews" className="gingham border-t-2 border-dashed border-ink/20" aria-labelledby="reviews-title">
      <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-12 md:py-24">
        <div className="sheet relative mx-auto max-w-3xl -rotate-1 px-6 py-8 text-center md:px-12">
          <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-28 -translate-x-1/2 rotate-2 bg-aqua opacity-80" />
          <h2 id="reviews-title" className="display text-green text-5xl md:text-6xl">
            Reviews
          </h2>
          {count > 0 ? (
            <div className="mt-4 flex flex-col items-center gap-2">
              <Stars value={average} className="size-7" label={`Rated ${average.toFixed(1)} out of 5`} />
              <p className="typed text-lg">
                {average.toFixed(1)} out of 5 &middot; {count} {count === 1 ? "review" : "reviews"}
              </p>
            </div>
          ) : (
            <p className="hand mt-3 text-3xl text-pink-deep">No reviews yet. Be the first to spread the word.</p>
          )}
          <ReviewForm handle={handle} productName={productName} />
        </div>

        {count > 0 && (
          <ul className="mt-14 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r, i) => (
              <li key={r.id} className={`note relative px-6 pb-6 pt-8 ${tilts[i % tilts.length]}`}>
                <span
                  aria-hidden
                  className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-2 opacity-80"
                  style={{ background: tapes[i % tapes.length] }}
                />
                <div className="flex items-center justify-between gap-3">
                  <Stars value={r.rating} label={`${r.rating} out of 5 stars`} />
                  <time dateTime={r.date} className="font-mono text-sm text-ink/70">
                    {date(r.date)}
                  </time>
                </div>
                {r.title && <h3 className="display mt-3 text-2xl text-green">{r.title}</h3>}
                <p className="mt-2 whitespace-pre-line leading-[28px]">{r.body}</p>
                {r.pictures.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {r.pictures.slice(0, 4).map((src) => (
                      <Image key={src} src={src} alt="" width={96} height={96} unoptimized className="size-20 rounded-sm object-cover shadow-paper" />
                    ))}
                  </div>
                )}
                <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="hand text-3xl text-pink-deep">{r.name}</span>
                  {r.verified && (
                    <span className="inline-flex items-center gap-1 font-mono text-sm text-green">
                      <BadgeCheck className="size-4" aria-hidden /> Verified buyer
                    </span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
