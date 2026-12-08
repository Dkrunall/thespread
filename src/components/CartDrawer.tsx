"use client";

import Link from "next/link";
import Cutout from "./Cutout";
import Drawer from "./Drawer";
import CartLine from "./CartLine";
import { itemKey, useCart } from "@/context/CartContext";
import { aed, summarize, WELCOME } from "@/data/offers";

export default function CartDrawer() {
  const { cart, isCartOpen, setIsCartOpen, code } = useCart();
  const s = summarize(cart, code);
  const close = () => setIsCartOpen(false);

  return (
    <Drawer open={isCartOpen} onClose={close} side="right" title="Your basket">
      {cart.length === 0 ? (
        <div className="flex-1 grid place-content-center justify-items-center text-center gap-5 px-8">
          <Cutout name="art/toast" className="w-44 h-auto -rotate-6" sizes="180px" />
          <p className="hand text-4xl">Nothing on your toast yet.</p>
          <button type="button" className="btn" onClick={close}>
            Keep browsing
          </button>
        </div>
      ) : (
        <>
          <ul className="flex-1 overflow-y-auto p-5 grid gap-3 content-start">
            {cart.map((item) => (
              <CartLine key={itemKey(item)} item={item} onNavigate={close} />
            ))}
          </ul>
          <div className="p-5 border-t-2 border-dashed border-ink/25 font-mono">
            {s.codeSaving > 0 && (
              <div className="flex justify-between text-green">
                <span>{WELCOME.code}</span>
                <span>-{aed(s.codeSaving)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Delivery</span>
              <span>{s.delivery ? aed(s.delivery) : "Free"}</span>
            </div>
            <div className="typed flex justify-between text-xl mt-1">
              <span>Total</span>
              <span>{aed(s.total)}</span>
            </div>
            <p className="mt-3 mb-4 rounded-sm bg-butter/60 px-3 py-2 text-center text-sm">
              {s.toFreeDelivery > 0 ? `Add ${aed(s.toFreeDelivery)} more for free delivery` : "Free delivery unlocked"}
            </p>
            <div className="grid gap-2.5">
              <Link href="/checkout" onClick={close} className="btn">
                Check out
              </Link>
              <Link href="/cart" onClick={close} className="btn btn-line">
                View basket
              </Link>
            </div>
          </div>
        </>
      )}
    </Drawer>
  );
}
