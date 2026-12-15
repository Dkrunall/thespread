"use client";

import { startTransition, useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReview, type ReviewFormState } from "@/app/actions/reviews";

/** "Write a review" form; reviews go to Judge.me and show once published there. */
export default function ReviewForm({ handle, productName }: { handle: string; productName: string }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [state, action, pending] = useActionState<ReviewFormState, FormData>(submitReview, null);

  if (state?.ok) {
    return <p className="hand mt-6 text-3xl text-green">{state.message}</p>;
  }
  if (!open) {
    return (
      <button type="button" className="btn mt-6" onClick={() => setOpen(true)}>
        Write a review
      </button>
    );
  }

  return (
    <form
      // Submitted by hand so a rejected review keeps what the customer typed.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="sheet relative mt-6 grid gap-4 p-5 text-left md:p-6"
    >
      <input type="hidden" name="product" value={handle} />
      <input type="hidden" name="rating" value={rating || ""} />
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <p className="typed text-lg">Review {productName}</p>

      <fieldset>
        <legend className="font-mono text-sm">Your rating</legend>
        <div className="mt-1 flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              aria-pressed={rating === n}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              className="p-0.5 text-pink-deep"
            >
              <Star className={`size-8 ${n <= (hover || rating) ? "fill-current" : "text-pink-deep/40"}`} strokeWidth={1.6} />
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 font-mono text-sm">
          Name
          <input name="name" required maxLength={80} autoComplete="name" className="field font-sans text-base" />
        </label>
        <label className="grid gap-1 font-mono text-sm">
          Email <span className="text-ink/60">(not shown, used to confirm your review)</span>
          <input name="email" type="email" required autoComplete="email" className="field font-sans text-base" />
        </label>
      </div>
      <label className="grid gap-1 font-mono text-sm">
        Title <span className="text-ink/60">(optional)</span>
        <input name="title" maxLength={120} className="field font-sans text-base" />
      </label>
      <label className="grid gap-1 font-mono text-sm">
        Your review
        <textarea name="body" required minLength={5} maxLength={3000} rows={4} className="field font-sans text-base" />
      </label>

      {state && !state.ok && (
        <p role="alert" className="rounded-sm bg-pink/25 px-3 py-2 font-mono text-sm">
          {state.message}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn" disabled={pending || rating === 0}>
          {pending ? "Sending…" : "Send review"}
        </button>
        <button type="button" className="btn btn-line" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}
