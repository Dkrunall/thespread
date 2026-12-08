"use client";

import { useEffect } from "react";
import Link from "next/link";
import Cutout from "@/components/Cutout";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { useCart } from "@/context/CartContext";

/**
 * Checkout happens on Shopify. This page only forwards the shopper there,
 * for links and bookmarks that still point at /checkout.
 */
export default function CheckoutPage() {
  const { shopifyCart, cart } = useCart();
  const url = cart.length > 0 ? shopifyCart?.checkoutUrl : undefined;

  useEffect(() => {
    if (url) window.location.replace(url);
  }, [url]);

  return (
    <>
      <Header />
      <main className="flex-1 px-5 pt-36 pb-20 md:px-12 md:pt-44">
        <div className="mx-auto grid max-w-3xl justify-items-center gap-6 py-10 text-center">
          <Cutout name="art/toast" className="w-56 h-auto -rotate-6" sizes="224px" />
          {url ? (
            <>
              <p className="hand text-5xl">Taking you to secure checkout…</p>
              <a href={url} className="btn">
                Continue to checkout
              </a>
            </>
          ) : (
            <>
              <p className="hand text-5xl">Your basket is empty.</p>
              <Link href="/#shop" className="btn">
                See the menu
              </Link>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
