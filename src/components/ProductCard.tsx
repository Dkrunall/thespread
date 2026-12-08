"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import ProductArt from "./ProductArt";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import type { Product } from "@/data/products";
import { aed, planPrice } from "@/data/offers";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { products } = useCatalog();
  const best = (product.plans ?? []).reduce((m, p) => Math.max(m, p.off), 0);
  const [added, setAdded] = useState(false);
  const no = products.findIndex((p) => p.id === product.id) + 1;

  return (
    <article className="group relative">
      <Link href={`/spreads/${product.id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-sm" style={{ background: product.color }}>
          <ProductArt product={product} sizes="(min-width: 1024px) 22vw, 46vw" hover />
          <span className="typed absolute left-3 top-3 bg-card px-2 py-0.5 text-sm">No. {String(no).padStart(2, "0")}</span>
        </div>
        <h3 className="mt-3 pr-12 text-lg md:text-xl font-semibold leading-tight group-hover:text-pink-deep">{product.name}</h3>
      </Link>
      <p className="typed mt-1 pr-12">{aed(product.price)}</p>
      {best > 0 && <p className="pr-12 font-mono text-sm text-green">or {aed(planPrice(product.price, best))} on subscription</p>}
      {product.available === false && <p className="pr-12 font-mono text-sm text-pink-deep">Sold out</p>}
      <button
        type="button"
        className="absolute right-0 bottom-0 grid place-items-center size-11 rounded-full bg-green text-card hover:bg-green-deep transition-colors"
        aria-label={`Add ${product.name} to basket`}
        disabled={product.available === false}
        onClick={async () => {
          if (await addToCart(product)) {
            setAdded(true);
            setTimeout(() => setAdded(false), 1500);
          }
        }}
      >
        {added ? <Check className="size-5" /> : <Plus className="size-5" />}
      </button>
    </article>
  );
}
