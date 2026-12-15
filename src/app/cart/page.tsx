"use client";

import ImpulseBuy from "@/components/ImpulseBuy";
import Link from "next/link";
import Cutout from "@/components/Cutout";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import CartLine from "@/components/CartLine";
import DeliveryPin from "@/components/DeliveryPin";
import Receipt from "@/components/Receipt";
import { useCart } from "@/context/CartContext";

const pairingIdeas: Record<string, string> = {
  "saffron-honey": "pancakes",
  "herb-garlic": "fresh pasta",
  "spicy-thai": "fried eggs",
  "chocolate-hazelnut": "pastries",
};

export default function CartPage() {
  const { cart, shopifyCart, enabled, error } = useCart();
  const ideas = cart.map((i) => pairingIdeas[i.product.id]).filter(Boolean);

  return (
    <>
      <Header />
      <main className="flex-1 px-5 pt-36 pb-20 md:px-12 md:pt-44">
        <div className="mx-auto max-w-6xl">
          <h1 className="display text-green text-6xl md:text-8xl">Your basket</h1>

          {error && (
            <p role="alert" className="mt-6 rounded-sm bg-pink/25 px-4 py-3 font-mono">
              {error}
            </p>
          )}

          {cart.length === 0 || !shopifyCart ? (
            <div className="grid justify-items-center gap-6 py-20 text-center">
              <Cutout name="art/toast" className="w-56 h-auto -rotate-6" sizes="224px" />
              <p className="hand text-5xl">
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
              <Link href="/#shop" className="btn">
                Butter me up
              </Link>
              {enabled && (
                <div className="mt-6 w-full max-w-md text-left">
                  <ImpulseBuy title="Good places to start" count={4} />
                </div>
              )}
            </div>
          ) : (
            <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_380px]">
              <div>
                <ul className="grid gap-4">
                  {cart.map((item) => (
                    <CartLine key={item.id} item={item} size="lg" />
                  ))}
                </ul>
                {ideas.length > 0 && (
                  <p className="hand mt-8 text-4xl text-pink-deep">Goes beautifully with {ideas.join(" & ")}.</p>
                )}
                <div className="mt-8 max-w-xl">
                  <ImpulseBuy count={4} />
                </div>
                <DeliveryPin />
              </div>

              <Receipt>
                <a href={shopifyCart.checkoutUrl} className="btn">
                  Check out
                </a>
                <Link href="/#shop" className="btn btn-line">
                  Keep shopping
                </Link>
                <p className="text-center text-sm leading-relaxed">Daily dispatch across Dubai. Order before 2 PM for same-day delivery.</p>
              </Receipt>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
