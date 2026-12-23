"use client";

import { useEffect, useRef, useState } from "react";
import Quantity from "./Quantity";
import { useCart } from "@/context/CartContext";
import { addToCart as addAction } from "@/app/actions/cart";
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
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState(false);
  // Mobile: once the main button has scrolled away above, show a slim add bar at the bottom.
  const mainRow = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const el = mainRow.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const plan = plans.find((p) => p.id === planId) ?? null;
  const unit = plan ? planPrice(product.price, plan.off) : product.price;
  const best = plans.reduce((m, p) => Math.max(m, p.off), 0);
  const canBuy = enabled && Boolean(product.variantId) && product.available !== false;

  const add = async () => {
    setAdding(true);
    if (await addToCart(product, quantity, plan?.id)) setQuantity(1);
    setAdding(false);
  };

  // Buy now: add to the basket, then go straight to Shopify checkout.
  const buyNow = async () => {
    if (!product.variantId) return;
    setBuying(true);
    setBuyError(false);
    try {
      const cart = await addAction(product.variantId, quantity, plan?.id);
      window.location.href = cart.checkoutUrl;
    } catch {
      setBuyError(true);
      setBuying(false);
    }
  };

  const label = !enabled || !product.variantId
    ? "Ordering opens soon"
    : product.available === false
      ? "Sold out"
      : adding
        ? "Adding…"
        : plan ? "Subscribe" : "Add to basket";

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

      <div ref={mainRow} className="flex flex-wrap items-center gap-4">
        <Quantity name={product.name} value={quantity} onChange={setQuantity} min={1} />
        <button
          type="button"
          className="btn flex-1 min-w-56 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!canBuy || adding || buying}
          onClick={add}
        >
          {label}
        </button>
      </div>

      {canBuy && (
        <button type="button" className="btn btn-line mt-3 w-full disabled:cursor-not-allowed disabled:opacity-60" disabled={adding || buying} onClick={buyNow}>
          {buying ? "Going to checkout…" : "Buy now"}
        </button>
      )}
      {buyError && <p role="alert" className="mt-2 text-sm text-pink-deep">Sorry, we couldn&apos;t start checkout. Please try again.</p>}

      {showBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t-2 border-dashed border-ink/25 bg-card/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-paper backdrop-blur md:hidden">
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate font-semibold">{product.name}</p>
            <p className="typed text-sm">{aed(unit * quantity)}</p>
          </div>
          <button type="button" className="btn shrink-0 disabled:cursor-not-allowed disabled:opacity-60" disabled={!canBuy || adding} onClick={add}>
            {label}
          </button>
        </div>
      )}
    </div>
  );
}
