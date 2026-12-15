"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, LoaderCircle, Plus } from "lucide-react";
import ProductArt, { hasPhoto } from "./ProductArt";
import Price from "./Price";
import { useCart, type CartItem } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { unitOf, type Product } from "@/data/products";

/** True when the basket holds a single flavour. */
export const oneFlavour = (cart: CartItem[]) => new Set(cart.map((i) => i.product.base ?? i.product.id)).size === 1;

/**
 * Up to `count` add-ons for the basket: things not already in it, favouring the same
 * collection as what's there, then the small butter sticks (an easy extra), then ones with photos.
 */
function suggestionsFor(cart: CartItem[], products: Product[], count: number) {
  const inCart = new Set(cart.map((i) => i.product.id));
  const tags = new Set(cart.flatMap((i) => i.product.tags));
  const score = (p: Product) =>
    (p.tags.some((t) => tags.has(t)) ? 2 : 0) + (p.format === "stick" ? 1 : 0) + (hasPhoto(p.base ?? p.id) ? 1 : 0);
  return products
    .filter((p) => !inCart.has(p.id) && p.variantId && p.available !== false)
    .map((p, i) => ({ p, s: score(p), i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, count)
    .map(({ p }) => p);
}

function AddButton({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [state, setState] = useState<"idle" | "adding" | "added">("idle");
  return (
    <button
      type="button"
      aria-label={`Add ${product.name} to basket`}
      disabled={state === "adding"}
      onClick={async () => {
        setState("adding");
        const ok = await addToCart(product);
        setState(ok ? "added" : "idle");
      }}
      className="grid size-10 shrink-0 place-items-center rounded-full bg-green text-card shadow-paper transition-colors hover:bg-green-deep disabled:opacity-70"
    >
      {state === "adding" ? <LoaderCircle className="size-5 animate-spin" /> : state === "added" ? <Check className="size-5" /> : <Plus className="size-5" />}
    </button>
  );
}

/** "People also bought" add-ons shown in the basket, just before checkout. */
export default function ImpulseBuy({
  onNavigate,
  count = 3,
  title = "People also bought",
}: {
  onNavigate?: () => void;
  count?: number;
  title?: string;
}) {
  const { cart } = useCart();
  const { products } = useCatalog();
  const picks = suggestionsFor(cart, products, count);
  if (picks.length === 0) return null;

  return (
    <section aria-label={title} className="note relative mb-4 px-4 pb-4 pt-5 font-sans">
      <span aria-hidden className="absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rotate-2 bg-aqua opacity-80" />
      <p className="hand text-3xl leading-none text-pink-deep">{title}</p>
      {oneFlavour(cart) && <p className="mt-1 text-sm leading-snug">One jar? That&rsquo;s cute. Life&rsquo;s too short for just one flavour.</p>}
      <ul className="mt-3 grid gap-2.5">
        {picks.map((p) => (
          <li key={p.id} className="flex items-center gap-3">
            <Link
              href={`/spreads/${p.id}`}
              onClick={onNavigate}
              aria-hidden
              tabIndex={-1}
              className="relative h-14 w-12 shrink-0 overflow-hidden rounded-sm"
              style={{ background: p.color }}
            >
              <ProductArt product={p} variant="thumb" sizes="48px" />
            </Link>
            <div className="min-w-0 flex-1 leading-tight">
              <Link href={`/spreads/${p.id}`} onClick={onNavigate} className="block truncate font-semibold hover:text-pink-deep">
                {p.name}
              </Link>
              <p className="typed text-sm">
                <Price product={p} />
              </p>
              <p className="font-mono text-xs text-ink/70">{unitOf(p)}</p>
            </div>
            <AddButton product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
