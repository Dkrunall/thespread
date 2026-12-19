"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, LoaderCircle, Plus } from "lucide-react";
import Image from "next/image";
import ProductArt from "./ProductArt";
import { textures } from "@/data/product-media";
import Price from "./Price";
import { useCart } from "@/context/CartContext";
import { flavourOf, unitOf, type Product } from "@/data/products";
import { aed, planPrice } from "@/data/offers";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addToCart, cart } = useCart();
  const best = (product.plans ?? []).reduce((m, p) => Math.max(m, p.off), 0);
  const [state, setState] = useState<"idle" | "adding" | "added">("idle");
  const inBasket = cart.filter((i) => i.product.id === product.id).reduce((n, i) => n + i.quantity, 0);

  return (
    <article className="group relative">
      <Link href={`/spreads/${product.id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-sm" style={{ background: product.color }}>
          <ProductArt product={product} sizes="(min-width: 1024px) 22vw, 46vw" hover />
          {textures.has(flavourOf(product)) && (
            <Image
              src={`/textures/${flavourOf(product)}.webp`}
              alt=""
              fill
              sizes="(min-width: 1024px) 22vw, 46vw"
              className="card-swap object-cover"
              // Each card starts a little later than the one before, so the change ripples along the row.
              style={{ animationDelay: `${1.5 + (index % 8) * 0.9}s` }}
            />
          )}
        </div>
        <h3 className="mt-3 pr-12 text-lg md:text-xl font-semibold leading-tight group-hover:text-pink-deep">{product.name}</h3>
      </Link>
      <p className="pr-12 font-mono text-sm text-ink/70">{unitOf(product)}</p>
      <p className="typed mt-1 pr-12">
        <Price product={product} />
      </p>
      {best > 0 && <p className="pr-12 font-mono text-sm text-green">or {aed(planPrice(product.price, best))} on subscription</p>}
      {product.available === false && <p className="pr-12 font-mono text-sm text-pink-deep">Sold out</p>}
      {inBasket > 0 && (
        <p className="pr-12 font-mono text-sm text-green flex items-center gap-1">
          <Check className="size-4" aria-hidden /> {inBasket} in basket
        </p>
      )}
      <button
        type="button"
        className={`absolute right-0 bottom-0 grid place-items-center size-11 rounded-full text-card transition-colors ${
          state === "added" ? "bg-pink-deep" : "bg-green hover:bg-green-deep"
        }`}
        aria-label={state === "added" ? `${product.name} added to basket` : `Add ${product.name} to basket`}
        aria-busy={state === "adding"}
        disabled={product.available === false || state === "adding"}
        onClick={async () => {
          setState("adding");
          if (await addToCart(product)) {
            setState("added");
            setTimeout(() => setState("idle"), 4000);
          } else {
            setState("idle");
          }
        }}
      >
        {state === "adding" ? (
          <LoaderCircle className="size-5 animate-spin" />
        ) : state === "added" ? (
          <Check className="size-5" strokeWidth={3} />
        ) : (
          <Plus className="size-5" />
        )}
      </button>
    </article>
  );
}
