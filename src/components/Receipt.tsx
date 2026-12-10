"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { aed, FREE_DELIVERY_FROM } from "@/data/offers";
import { gramsIn } from "@/data/products";

/** Till-receipt summary of the Shopify basket, used on the basket page. */
export default function Receipt({ children }: { children: React.ReactNode }) {
  const { cart, shopifyCart } = useCart();
  if (!shopifyCart) return null;
  const toFreeDelivery = Math.max(0, FREE_DELIVERY_FROM - shopifyCart.total);

  return (
    <aside aria-label="Order summary" className="sheet p-6 md:p-7 font-mono lg:sticky lg:top-32">
      <p className="typed text-center text-lg">THE DAILY SPREAD</p>
      <p className="text-center text-sm">Dubai gourmet kitchen, UAE</p>
      <ul className="mt-5 grid gap-2 border-t-2 border-dashed border-ink/30 pt-5">
        {cart.map((item) => (
          <li key={item.id}>
            <div className="flex items-baseline gap-2">
              <span className="min-w-0">
                {item.quantity} x {item.product.name}
              </span>
              <span aria-hidden className="flex-1 border-b-2 border-dotted border-ink/25" />
              <span className="whitespace-nowrap">{aed(item.subtotal)}</span>
            </div>
            {item.plan && <p className="text-sm text-green">↻ {item.plan.name}</p>}
          </li>
        ))}
      </ul>

      <PromoCode />

      <dl className="mt-5 grid gap-2 border-t-2 border-dashed border-ink/30 pt-5">
        <div className="flex justify-between gap-4">
          <dt>Weight</dt>
          <dd>{(cart.reduce((g, item) => g + item.quantity * gramsIn(item.product), 0) / 1000).toFixed(2)} kg</dd>
        </div>
        {shopifyCart.discount > 0 && (
          <div className="flex justify-between gap-4 text-green">
            <dt>Discounts</dt>
            <dd className="whitespace-nowrap">-{aed(shopifyCart.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt>Delivery</dt>
          <dd className="text-right">At checkout</dd>
        </div>
        <div className="typed flex justify-between gap-4 text-2xl pt-2">
          <dt>Subtotal</dt>
          <dd className="whitespace-nowrap">{aed(shopifyCart.total)}</dd>
        </div>
      </dl>

      <p className="mt-4 rounded-sm bg-butter/60 px-3 py-2 text-center text-sm">
        {toFreeDelivery > 0
          ? `Add ${aed(toFreeDelivery)} more for free delivery`
          : `Free delivery on orders over AED ${FREE_DELIVERY_FROM}`}
      </p>

      <div className="mt-6 grid gap-3">{children}</div>
    </aside>
  );
}

function PromoCode() {
  const { shopifyCart, applyCode, removeCode } = useCart();
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const code = shopifyCart?.codes[0];

  if (code) {
    return (
      <div className="mt-5 border-t-2 border-dashed border-ink/30 pt-5">
        <div className="flex items-center justify-between gap-3">
          <span>
            Code <span className="typed">{code.code}</span> {code.applicable ? "applied" : "added"}
          </span>
          <button type="button" className="underline underline-offset-4 py-2 hover:text-pink-deep" onClick={removeCode}>
            Remove
          </button>
        </div>
        {!code.applicable && <p className="mt-1 text-sm text-pink-deep">It doesn’t apply to the jars in your basket.</p>}
      </div>
    );
  }

  // Not a <form>: forms can't nest, and this may sit inside one.
  const apply = async () => {
    if (!draft.trim()) return;
    setBusy(true);
    const ok = await applyCode(draft);
    setBusy(false);
    if (ok) {
      setDraft("");
      setMessage("");
    } else setMessage("That code isn’t valid for this basket.");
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
          aria-invalid={!!message}
          aria-describedby={message ? "promo-error" : undefined}
        />
        <button type="button" className="btn btn-line shrink-0 px-4" onClick={apply} disabled={busy}>
          {busy ? "…" : "Apply"}
        </button>
      </div>
      {message && (
        <p id="promo-error" role="alert" className="mt-1.5 text-sm text-pink-deep">
          {message}
        </p>
      )}
    </div>
  );
}
