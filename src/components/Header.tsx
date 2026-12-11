"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, ShoppingBag, UserRound } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { FREE_DELIVERY_FROM, pct, SUBSCRIBE_SAVE } from "@/data/offers";
import AddedNote from "./AddedNote";
import CartDrawer from "./CartDrawer";
import LiveUpdates from "./LiveUpdates";
import Logo from "./Logo";
import MenuDrawer from "./MenuDrawer";

/** Height of the free-delivery bar, in px (h-9). */
const BAR = 36;

export default function Header() {
  const { setIsCartOpen, cartCount } = useCart();
  const { subscriptions } = useCatalog();
  const [scrolled, setScrolled] = useState(false);
  const [barLeft, setBarLeft] = useState(BAR);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
      setBarLeft(Math.max(0, BAR - window.scrollY));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <p className="typed relative z-50 flex h-9 items-center justify-center gap-2 bg-green px-4 text-center text-sm text-card md:text-base">
        <span>
          Free delivery on orders over{" "}
          <span className="text-butter">AED {FREE_DELIVERY_FROM}</span>
        </span>
        {subscriptions && (
          <>
            <span aria-hidden className="hidden text-pink sm:inline">
              ✦
            </span>
            <Link
              href="/#subscribe"
              className="hidden underline decoration-butter underline-offset-4 hover:text-butter sm:inline"
            >
              Subscribe &amp; save {pct(SUBSCRIBE_SAVE)}
            </Link>
          </>
        )}
      </p>
      <header
        className="fixed inset-x-0 z-40 pointer-events-none"
        style={{ top: barLeft }}
      >
        <div
          aria-hidden
          className={`absolute inset-x-0 top-0 h-28 backdrop-blur-md transition-opacity duration-300 [mask-image:linear-gradient(#000_55%,transparent)] ${scrolled ? "opacity-100" : "opacity-0"}`}
        />
        <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 md:px-12 pt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="round-btn pointer-events-auto shrink-0"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu className="size-5" />
            </button>
            <Link
              href="/#shop"
              className="typed pointer-events-auto grid h-12 place-items-center whitespace-nowrap rounded-full bg-green px-3.5 text-sm text-card shadow-paper transition-colors hover:bg-green-deep md:px-6 md:text-base"
            >
              <span>
                Shop<span className="max-md:hidden"> the spreads</span>
              </span>
            </Link>
          </div>
          <Link
            href="/"
            aria-label="The Daily Spread, home"
            className="pointer-events-auto"
          >
            <Logo
              eager
              className={`w-auto transition-[height] duration-300 ${scrolled ? "h-14 md:h-16" : "h-14 md:h-28"}`}
            />
          </Link>
          <div className="flex items-center justify-end gap-2">
            <Link
              href="/account"
              prefetch={false}
              className="round-btn pointer-events-auto hidden md:grid"
              aria-label="My account"
            >
              <UserRound className="size-5" />
            </Link>
            <button
              type="button"
              className="round-btn pointer-events-auto relative"
              aria-label={`Open basket, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
              onClick={() => setIsCartOpen(true)}
            >
              <ShoppingBag className="size-5" />
              {cartCount > 0 && (
                <span className="typed absolute -top-1 -right-1 grid place-items-center min-w-6 h-6 px-1 rounded-full bg-pink text-ink text-sm leading-none">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>
      <MenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
      <CartDrawer />
      <AddedNote />
      <LiveUpdates />
    </>
  );
}
