"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import Cutout from "@/components/Cutout";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { prepareCheckout, type CheckoutDetails } from "@/app/actions/cart";
import { useCart } from "@/context/CartContext";
import { aed, DELIVERY_FEE, DELIVERY_TIME, FREE_DELIVERY_FROM } from "@/data/offers";

const EMIRATES = ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Umm al-Quwain", "Ras al-Khaimah", "Fujairah"];
const SAVED = "thedailyspread_checkout";
const EMPTY: CheckoutDetails = { email: "", phone: "", firstName: "", lastName: "", address1: "", address2: "", city: "", emirate: "Dubai", note: "" };

function Field({
  label,
  className,
  ...input
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="typed mb-1.5 block">{label}</span>
      <input className="field" {...input} />
    </label>
  );
}

/**
 * The Daily Spread's own checkout: contact and delivery details are collected
 * here and saved on the Shopify cart, then Shopify's checkout opens with them
 * filled in, only to take payment.
 */
export default function CheckoutPage() {
  const { cart, shopifyCart, enabled, cartCount } = useCart();
  const [d, setD] = useState<CheckoutDetails>(EMPTY);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  // Keep details for this visit, e.g. when coming back from Shopify's payment page.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SAVED);
      // sessionStorage only exists after hydration, so this one-off restore runs here.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setD({ ...EMPTY, ...JSON.parse(saved) });
    } catch {}
  }, []);
  const set = (k: keyof CheckoutDetails) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const next = { ...d, [k]: e.target.value };
    setD(next);
    try {
      sessionStorage.setItem(SAVED, JSON.stringify(next));
    } catch {}
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSending(true);
    const result = await prepareCheckout(d);
    if ("url" in result) {
      window.location.assign(result.url);
      return;
    }
    setError(result.error);
    setSending(false);
  };

  const empty = cart.length === 0 || !shopifyCart;
  const goods = shopifyCart?.total ?? 0;
  const delivery = goods >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;

  return (
    <>
      <Header />
      <main className="flex-1 px-5 pt-36 pb-20 md:px-12 md:pt-44">
        <div className="mx-auto max-w-6xl">
          <h1 className="display text-green text-6xl md:text-8xl">Check out</h1>

          {empty ? (
            <div className="grid justify-items-center gap-6 py-20 text-center">
              <Cutout name="art/toast" className="w-56 h-auto -rotate-6" sizes="224px" />
              <p className="hand text-5xl">{enabled ? "Your basket is empty." : "Ordering opens soon."}</p>
              <Link href="/#shop" className="btn">
                See the menu
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_400px]">
              <div className="grid gap-7">
                <section className="sheet grid gap-5 p-6 sm:grid-cols-2 md:p-8" aria-labelledby="contact">
                  <h2 id="contact" className="display text-4xl sm:col-span-2">
                    <span className="hand mr-3 text-pink-deep">1</span>Contact
                  </h2>
                  <Field label="Email" type="email" autoComplete="email" required value={d.email} onChange={set("email")} />
                  <Field
                    label="Phone (optional)"
                    type="tel"
                    autoComplete="tel"
                    placeholder="050 123 4567"
                    value={d.phone}
                    onChange={set("phone")}
                  />
                  <p className="text-base leading-snug sm:col-span-2">We’ll send your order confirmation here. A phone number helps the driver find you.</p>
                </section>

                <section className="sheet grid gap-5 p-6 sm:grid-cols-2 md:p-8" aria-labelledby="delivery">
                  <h2 id="delivery" className="display text-4xl sm:col-span-2">
                    <span className="hand mr-3 text-pink-deep">2</span>Delivery
                  </h2>
                  <Field label="First name" autoComplete="given-name" required value={d.firstName} onChange={set("firstName")} />
                  <Field label="Last name" autoComplete="family-name" required value={d.lastName} onChange={set("lastName")} />
                  <Field
                    className="sm:col-span-2"
                    label="Address"
                    autoComplete="address-line1"
                    placeholder="Building, street"
                    required
                    value={d.address1}
                    onChange={set("address1")}
                  />
                  <Field
                    className="sm:col-span-2"
                    label="Apartment, villa, floor (optional)"
                    autoComplete="address-line2"
                    value={d.address2}
                    onChange={set("address2")}
                  />
                  <Field label="Area / city" autoComplete="address-level2" placeholder="Jumeirah" required value={d.city} onChange={set("city")} />
                  <label className="block">
                    <span className="typed mb-1.5 block">Emirate</span>
                    <select className="field cursor-pointer" autoComplete="address-level1" value={d.emirate} onChange={set("emirate")}>
                      {EMIRATES.map((name) => (
                        <option key={name}>{name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="typed mb-1.5 block">Delivery notes (optional)</span>
                    <textarea
                      className="field min-h-24"
                      maxLength={500}
                      placeholder="Gate code, best time to deliver…"
                      value={d.note}
                      onChange={set("note")}
                    />
                  </label>
                  <div className="flex items-center justify-between gap-4 rounded-sm border-2 border-green bg-butter/45 p-4 sm:col-span-2">
                    <span>
                      <span className="block text-xl font-semibold leading-tight">Standard delivery, chilled</span>
                      <span className="block">{DELIVERY_TIME} across the UAE</span>
                    </span>
                    <span className="typed whitespace-nowrap">{delivery ? aed(delivery) : "Free"}</span>
                  </div>
                </section>

                <section className="sheet grid gap-3 p-6 md:p-8" aria-labelledby="payment">
                  <h2 id="payment" className="display text-4xl">
                    <span className="hand mr-3 text-pink-deep">3</span>Payment
                  </h2>
                  <p className="flex items-start gap-3 text-lg leading-snug">
                    <Lock aria-hidden className="mt-1 size-5 shrink-0 text-green" />
                    You’ll pay on Shopify’s secure checkout. Your details above will already be filled in.
                  </p>
                </section>

                {error && (
                  <p role="alert" className="rounded-sm bg-pink/25 px-4 py-3 font-mono">
                    {error}
                  </p>
                )}
              </div>

              <aside aria-label="Order summary" className="sheet p-6 md:p-7 font-mono lg:sticky lg:top-32">
                <p className="typed text-center text-lg">THE DAILY SPREAD</p>
                <p className="text-center text-sm">Dubai gourmet kitchen, UAE</p>
                <ul className="mt-5 grid gap-2 border-t-2 border-dashed border-ink/30 pt-5">
                  {cart.map((item) => (
                    <li key={item.id}>
                      <div className="flex items-baseline gap-2">
                        <span className="min-w-0">
                          {item.quantity} x {item.product.name}
                        </span>
                        <span aria-hidden className="flex-1 border-b-2 border-dotted border-ink/25" />
                        <span className="whitespace-nowrap">{aed(item.subtotal)}</span>
                      </div>
                      {item.plan && <p className="text-sm text-green">↻ {item.plan.name}</p>}
                    </li>
                  ))}
                </ul>
                <dl className="mt-5 grid gap-2 border-t-2 border-dashed border-ink/30 pt-5">
                  <div className="flex justify-between gap-4">
                    <dt>Weight</dt>
                    <dd>{(cartCount * 0.2).toFixed(1)} kg</dd>
                  </div>
                  {shopifyCart.discount > 0 && (
                    <div className="flex justify-between gap-4 text-green">
                      <dt>{shopifyCart.codes.find((c) => c.applicable)?.code ?? "Discounts"}</dt>
                      <dd className="whitespace-nowrap">-{aed(shopifyCart.discount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <dt>Delivery</dt>
                    <dd className="whitespace-nowrap">{delivery ? aed(delivery) : "Free"}</dd>
                  </div>
                  <div className="typed flex justify-between gap-4 text-2xl pt-2">
                    <dt>Total</dt>
                    <dd className="whitespace-nowrap">{aed(goods + delivery)}</dd>
                  </div>
                </dl>
                {delivery > 0 && (
                  <p className="mt-4 rounded-sm bg-butter/60 px-3 py-2 text-center text-sm">
                    Add {aed(FREE_DELIVERY_FROM - goods)} more for free delivery
                  </p>
                )}
                <button type="submit" className="btn mt-6 w-full disabled:opacity-60" disabled={sending}>
                  {sending ? "Opening secure payment…" : "Continue to payment"}
                </button>
                <Link href="/cart" className="btn btn-line mt-3 w-full">
                  Edit basket
                </Link>
                <p className="mt-4 text-center text-sm leading-relaxed">Final amount, including any tax, is confirmed on the payment page.</p>
              </aside>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
