"use client";

import { useState } from "react";
import { itemKey, unitPrice, useCart } from "@/context/CartContext";
import { aed, FREE_DELIVERY_FROM, pct, SUBSCRIBE_SAVE, summarize, WELCOME } from "@/data/offers";

/** Till-receipt order summary shared by the basket and checkout pages. */
export default function Receipt({ sameDay = false, children }: { sameDay?: boolean; children: React.ReactNode }) {
  const { cart, cartCount, code } = useCart();
  const s = summarize(cart, code, sameDay);
  const onlySubscriptions = cart.length > 0 && cart.every((i) => i.every);

  return (
    <aside aria-label="Order summary" className="sheet p-6 md:p-7 font-mono lg:sticky lg:top-32">
      <p className="typed text-center text-lg">THE DAILY SPREAD</p>
      <p className="text-center text-sm">Dubai gourmet kitchen, UAE</p>
      <ul className="mt-5 grid gap-2 border-t-2 border-dashed border-ink/30 pt-5">
        {cart.map((item) => (
          <li key={itemKey(item)}>
            <div className="flex items-baseline gap-2">
              <span className="min-w-0">
                {item.quantity} x {item.product.name}
              </span>
              <span aria-hidden className="flex-1 border-b-2 border-dotted border-ink/25" />
              <span className="whitespace-nowrap">{aed(unitPrice(item) * item.quantity)}</span>
            </div>
            {item.every && (
              <p className="text-sm text-green">
                ↻ every {item.every} weeks, {pct(SUBSCRIBE_SAVE)} off
              </p>
            )}
          </li>
        ))}
      </ul>

      <PromoCode />

      <dl className="mt-5 grid gap-2 border-t-2 border-dashed border-ink/30 pt-5">
        <div className="flex justify-between gap-4">
          <dt>Weight</dt>
          <dd>{(cartCount * 0.2).toFixed(1)} kg</dd>
        </div>
        {s.subscriptionSaving > 0 && (
          <div className="flex justify-between gap-4 text-green">
            <dt>Subscribe &amp; Save</dt>
            <dd className="whitespace-nowrap">-{aed(s.subscriptionSaving)}</dd>
          </div>
        )}
        {s.codeSaving > 0 && (
          <div className="flex justify-between gap-4 text-green">
            <dt>{WELCOME.code}</dt>
            <dd className="whitespace-nowrap">-{aed(s.codeSaving)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt>{sameDay ? "Same-day delivery" : "Delivery"}</dt>
          <dd className="whitespace-nowrap">{s.delivery ? aed(s.delivery) : "Free"}</dd>
        </div>
        <div className="typed flex justify-between gap-4 text-2xl pt-2">
          <dt>Total</dt>
          <dd className="whitespace-nowrap">{aed(s.total)}</dd>
        </div>
      </dl>

      <p className="mt-4 rounded-sm bg-butter/60 px-3 py-2 text-center text-sm">
        {s.toFreeDelivery > 0 ? `Add ${aed(s.toFreeDelivery)} more for free delivery` : `Free delivery unlocked (orders over AED ${FREE_DELIVERY_FROM})`}
      </p>
      {s.codeValid && onlySubscriptions && (
        <p className="mt-2 text-center text-sm">
          {WELCOME.code} works on one-off jars. Subscriptions already save {pct(SUBSCRIBE_SAVE)}.
        </p>
      )}

      <div className="mt-6 grid gap-3">{children}</div>
    </aside>
  );
}

function PromoCode() {
  const { code, setCode } = useCart();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  if (code?.toUpperCase() === WELCOME.code) {
    return (
      <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-dashed border-ink/30 pt-5">
        <span>
          Code <span className="typed">{WELCOME.code}</span> applied
        </span>
        <button type="button" className="underline underline-offset-4 py-2 hover:text-pink-deep" onClick={() => setCode(null)}>
          Remove
        </button>
      </div>
    );
  }

  // Not a <form>: the receipt sits inside the checkout form, and forms can't nest.
  const apply = () => {
    if (draft.trim().toUpperCase() === WELCOME.code) {
      setCode(WELCOME.code);
      setDraft("");
      setError("");
    } else {
      setError("That code isn’t valid.");
    }
  };

  return (
    <div className="mt-5 border-t-2 border-dashed border-ink/30 pt-5">
      <label htmlFor="promo" className="typed mb-1.5 block">
        Discount code
      </label>
      <div className="flex gap-2">
        <input
          id="promo"
          className="field uppercase"
          value={draft}
          autoComplete="off"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply();
            }
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "promo-error" : undefined}
        />
        <button type="button" className="btn btn-line shrink-0 px-4" onClick={apply}>
          Apply
        </button>
      </div>
      {error && (
        <p id="promo-error" role="alert" className="mt-1.5 text-sm text-pink-deep">
          {error}
        </p>
      )}
    </div>
  );
}
