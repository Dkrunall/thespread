"use client";

import Link from "next/link";
import ProductArt from "./ProductArt";
import Quantity from "./Quantity";
import { itemKey, unitPrice, useCart, type CartItem } from "@/context/CartContext";
import { aed, pct, SUBSCRIBE_SAVE } from "@/data/offers";

/** One line of the basket, used in the basket drawer and on the basket page. */
export default function CartLine({ item, size = "sm", onNavigate }: { item: CartItem; size?: "sm" | "lg"; onNavigate?: () => void }) {
  const { updateQuantity, removeFromCart } = useCart();
  const { product, quantity, every } = item;
  const key = itemKey(item);
  const lg = size === "lg";

  return (
    <li className={`sheet flex ${lg ? "gap-5 p-4" : "gap-4 p-3"}`}>
      <Link
        href={`/spreads/${product.id}`}
        onClick={onNavigate}
        aria-hidden
        tabIndex={-1}
        className={`relative shrink-0 overflow-hidden rounded-sm ${lg ? "w-24 md:w-32 h-28 md:h-36" : "w-20 h-24"}`}
      >
        <ProductArt product={product} variant="thumb" sizes={lg ? "128px" : "80px"} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="flex flex-wrap justify-between gap-x-3">
          <div className="min-w-0">
            <Link
              href={`/spreads/${product.id}`}
              onClick={onNavigate}
              className={`font-semibold leading-tight hover:text-pink-deep ${lg ? "text-2xl" : ""}`}
            >
              {product.name}
            </Link>
            <p className={`font-mono text-ink/75 ${lg ? "" : "text-sm"}`}>
              200g jar, {aed(unitPrice(item))}
              {every && <s className="ml-1.5">{aed(product.price)}</s>}
            </p>
            {every && (
              <p className={`font-mono text-green ${lg ? "" : "text-sm"}`}>
                ↻ Every {every} weeks, save {pct(SUBSCRIBE_SAVE)}
              </p>
            )}
          </div>
          <p className={`typed whitespace-nowrap ${lg ? "text-xl" : ""}`}>{aed(unitPrice(item) * quantity)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <Quantity name={product.name} value={quantity} onChange={(n) => updateQuantity(key, n)} />
          <button
            type="button"
            className={`font-mono underline underline-offset-4 py-2 hover:text-pink-deep ${lg ? "" : "text-sm"}`}
            aria-label={`Remove ${product.name}${every ? " subscription" : ""}`}
            onClick={() => removeFromCart(key)}
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
