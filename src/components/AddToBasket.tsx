"use client";

import { useState } from "react";
import Quantity from "./Quantity";
import { useCart } from "@/context/CartContext";
import { aed, pct, SUBSCRIBE_EVERY, SUBSCRIBE_SAVE, subscriptionPrice, type Every } from "@/data/offers";
import type { Product } from "@/data/products";

export default function AddToBasket({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [plan, setPlan] = useState<"once" | "subscribe">("subscribe");
  const [every, setEvery] = useState<Every>(4);

  const unit = plan === "subscribe" ? subscriptionPrice(product.price) : product.price;

  return (
    <div className="mt-7">
      <fieldset className="grid gap-3">
        <legend className="typed mb-3">How would you like it?</legend>

        <label className="flex cursor-pointer gap-4 rounded-sm border-2 border-ink/25 bg-white p-4 has-checked:border-green has-checked:bg-butter/45">
          <input
            type="radio"
            name="plan"
            className="mt-1 size-5 shrink-0 accent-green"
            checked={plan === "subscribe"}
            onChange={() => setPlan("subscribe")}
          />
          <span className="flex-1">
            <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-xl font-semibold leading-tight">
              <span>
                Subscribe &amp; save {pct(SUBSCRIBE_SAVE)}
              </span>
              <span className="typed text-base whitespace-nowrap">
                {aed(subscriptionPrice(product.price))} <s className="font-normal text-ink/60">{aed(product.price)}</s>
              </span>
            </span>
            <span className="mt-1 block">A fresh jar on repeat, delivered on your schedule.</span>
            {plan === "subscribe" && (
              <span className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Delivery frequency">
                <span className="mr-1">Deliver every</span>
                {SUBSCRIBE_EVERY.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={every === n}
                    onClick={() => setEvery(n)}
                    className="typed min-h-11 rounded-full border-2 border-green px-4 text-green transition-colors hover:bg-butter aria-pressed:bg-green aria-pressed:text-card"
                  >
                    {n} weeks
                  </button>
                ))}
              </span>
            )}
          </span>
        </label>

        <label className="flex cursor-pointer gap-4 rounded-sm border-2 border-ink/25 bg-white p-4 has-checked:border-green has-checked:bg-butter/45">
          <input
            type="radio"
            name="plan"
            className="mt-1 size-5 shrink-0 accent-green"
            checked={plan === "once"}
            onChange={() => setPlan("once")}
          />
          <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-3 text-xl font-semibold leading-tight">
            One-time purchase
            <span className="typed text-base">{aed(product.price)}</span>
          </span>
        </label>
      </fieldset>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Quantity name={product.name} value={quantity} onChange={setQuantity} min={1} />
        <button
          type="button"
          className="btn flex-1 min-w-56"
          onClick={() => {
            addToCart(product, quantity, plan === "subscribe" ? every : undefined);
            setQuantity(1);
          }}
        >
          {plan === "subscribe" ? "Subscribe" : "Add to basket"}, {aed(unit * quantity)}
        </button>
      </div>
    </div>
  );
}
