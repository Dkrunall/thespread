"use client";

import Link from "next/link";
import Cutout from "./Cutout";
import Drawer from "./Drawer";
import ImpulseBuy from "./ImpulseBuy";
import CartLine from "./CartLine";
import { useCart } from "@/context/CartContext";
import { aed, FREE_DELIVERY_FROM } from "@/data/offers";

export default function CartDrawer() {
  const { cart, shopifyCart, isCartOpen, setIsCartOpen, enabled, error } = useCart();
  const close = () => setIsCartOpen(false);
  const toFreeDelivery = shopifyCart ? Math.max(0, FREE_DELIVERY_FROM - shopifyCart.total) : FREE_DELIVERY_FROM;

  return (
    <Drawer open={isCartOpen} onClose={close} side="right" title="Your basket">
      {error && (
        <p role="alert" className="mx-5 mt-4 rounded-sm bg-pink/25 px-3 py-2 font-mono text-sm">
          {error}
        </p>
      )}
      {cart.length === 0 || !shopifyCart ? (
        <div className="flex-1 grid place-content-center justify-items-center text-center gap-5 px-8">
          <Cutout name="art/toast" className="w-44 h-auto -rotate-6" sizes="180px" />
          <p className="hand text-4xl">
            {enabled ? (
              <>
                Your fridge called.
                <br />
                It&rsquo;s bored.
              </>
            ) : (
              "Ordering opens soon."
            )}
          </p>
          <Link href="/#shop" className="btn" onClick={close}>
            Butter me up
          </Link>
        </div>
      ) : (
        <>
          <ul className="min-h-0 flex-1 overflow-y-auto p-5 grid gap-3 content-start">
            {cart.map((item) => (
              <CartLine key={item.id} item={item} onNavigate={close} />
            ))}
            <li className="mt-3 list-none">
              <ImpulseBuy onNavigate={close} />
            </li>
          </ul>
          <div className="p-5 border-t-2 border-dashed border-ink/25 font-mono">
            {shopifyCart.discount > 0 && (
              <div className="flex justify-between text-green">
                <span>Discounts</span>
                <span>-{aed(shopifyCart.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Delivery</span>
              <span>At checkout</span>
            </div>
            <div className="typed flex justify-between text-xl mt-1">
              <span>Subtotal</span>
              <span>{aed(shopifyCart.total)}</span>
            </div>
            <p className="mt-3 mb-4 rounded-sm bg-butter/60 px-3 py-2 text-center text-sm">
              {toFreeDelivery > 0 ? `Add ${aed(toFreeDelivery)} more for free delivery` : `Free delivery on orders over AED ${FREE_DELIVERY_FROM}`}
            </p>
            <div className="grid gap-2.5">
              <a href={shopifyCart.checkoutUrl} className="btn">
                Check out
              </a>
              <Link href="/#shop" onClick={close} className="btn btn-line">
                Continue Shopping
              </Link>
            </div>
            {!shopifyCart.pin && (
              <Link href="/cart#pin-title" onClick={close} className="mt-3 block text-center font-mono text-sm underline underline-offset-4 hover:text-pink-deep">
                Add a map pin for the rider
              </Link>
            )}
          </div>
        </>
      )}
    </Drawer>
  );
}
