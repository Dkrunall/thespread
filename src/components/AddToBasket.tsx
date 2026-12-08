"use client";

import { useState } from "react";
import Quantity from "./Quantity";
import { useCart } from "@/context/CartContext";
import { aed, pct, planPrice } from "@/data/offers";
import type { Product } from "@/data/products";

/**
 * Quantity, purchase type and the add button for a product page.
 * Subscription options appear only for plans set up in Shopify.
 */
export default function AddToBasket({ product }: { product: Product }) {
  const { addToCart, enabled } = useCart();
  const plans = product.plans ?? [];
  const [quantity, setQuantity] = useState(1);
  const [planId, setPlanId] = useState<string | null>(plans[0]?.id ?? null);
  const [adding, setAdding] = useState(false);

  const plan = plans.find((p) => p.id === planId) ?? null;
  const unit = plan ? planPrice(product.price, plan.off) : product.price;
  const best = plans.reduce((m, p) => Math.max(m, p.off), 0);
  const canBuy = enabled && Boolean(product.variantId) && product.available !== false;

  const label = !enabled || !product.variantId
    ? "Ordering opens soon"
    : product.available === false
      ? "Sold out"
      : adding
        ? "Adding…"
        : `${plan ? "Subscribe" : "Add to basket"}, ${aed(unit * quantity)}`;

  return (
    <div className="mt-7">
      {plans.length > 0 && (
        <fieldset className="mb-5 grid gap-3">
          <legend className="typed mb-3">How would you like it?</legend>

          <label className="flex cursor-pointer gap-4 rounded-sm border-2 border-ink/25 bg-white p-4 has-checked:border-green has-checked:bg-butter/45">
            <input type="radio" name="plan" className="mt-1 size-5 shrink-0 accent-green" checked={plan !== null} onChange={() => setPlanId(plans[0].id)} />
            <span className="flex-1">
              <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-xl font-semibold leading-tight">
                <span>{best > 0 ? `Subscribe & save ${pct(best)}` : "Subscribe"}</span>
                {plan && plan.off > 0 && (
                  <span className="typed text-base whitespace-nowrap">
                    {aed(unit)} <s className="font-normal text-ink/60">{aed(product.price)}</s>
                  </span>
                )}
              </span>
              <span className="mt-1 block">A fresh jar on repeat, delivered on your schedule.</span>
              {plan && plans.length > 1 && (
                <span className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Delivery frequency">
                  {plans.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={planId === p.id}
                      onClick={() => setPlanId(p.id)}
                      className="typed min-h-11 rounded-full border-2 border-green px-4 text-green transition-colors hover:bg-butter aria-pressed:bg-green aria-pressed:text-card"
                    >
                      {p.name}
                    </button>
                  ))}
                </span>
              )}
            </span>
          </label>

          <label className="flex cursor-pointer gap-4 rounded-sm border-2 border-ink/25 bg-white p-4 has-checked:border-green has-checked:bg-butter/45">
            <input type="radio" name="plan" className="mt-1 size-5 shrink-0 accent-green" checked={plan === null} onChange={() => setPlanId(null)} />
            <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-3 text-xl font-semibold leading-tight">
              One-time purchase
              <span className="typed text-base">{aed(product.price)}</span>
            </span>
          </label>
        </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <Quantity name={product.name} value={quantity} onChange={setQuantity} min={1} />
        <button
          type="button"
          className="btn flex-1 min-w-56 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!canBuy || adding}
          onClick={async () => {
            setAdding(true);
            if (await addToCart(product, quantity, plan?.id)) setQuantity(1);
            setAdding(false);
          }}
        >
          {label}
        </button>
      </div>
    </div>
  );
}
