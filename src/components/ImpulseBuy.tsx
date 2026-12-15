import Link from "next/link";
import type { CartItem } from "@/context/CartContext";

/** True when the basket holds a single flavour, which is when we nudge for another. */
export const oneFlavour = (cart: CartItem[]) =>
  new Set(cart.map((i) => i.product.base ?? i.product.id)).size === 1;

/** "One jar? That's cute." nudge shown just before checkout. */
export default function ImpulseBuy({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="note relative mb-4 rotate-[-0.6deg] px-4 pb-4 pt-5 text-center font-sans">
      <span aria-hidden className="absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rotate-2 bg-aqua opacity-80" />
      <p className="display text-2xl text-green">One jar? <span className="text-pink-deep">That&rsquo;s cute.</span></p>
      <p className="mt-1 text-sm leading-snug">Life&rsquo;s too short to commit to just one flavour.</p>
      <Link href="/#shop" onClick={onNavigate} className="btn mt-3 w-full">
        Meet the whole gang
      </Link>
    </div>
  );
}
