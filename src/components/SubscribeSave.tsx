"use client";

import Image from "next/image";
import Link from "next/link";
import Cutout from "./Cutout";
import { useCatalog } from "@/context/CatalogContext";
import { FREE_DELIVERY_FROM, pct, SUBSCRIBE_SAVE } from "@/data/offers";

const steps = [
  { title: "Pick your spreads", text: "Any jar on the menu. Mix sweet and savoury if you like.", art: "art/knife" },
  {
    title: "On your schedule",
    text: "Choose how often a fresh batch lands at your door.",
    art: "art/stamp",
  },
  { title: `Save ${pct(SUBSCRIBE_SAVE)}`, text: "Off every single delivery, for as long as you subscribe.", art: "art/flower" },
];

/** Shown only once Shopify has subscription plans to sell. */
export default function SubscribeSave() {
  const { subscriptions } = useCatalog();
  if (!subscriptions) return null;
  return (
    <section id="subscribe" className="overflow-x-clip scroll-mt-24">
      <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-5 py-20 md:px-12 md:py-28 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative rotate-[-3deg] bg-white p-4 pb-16 shadow-lift">
            <span aria-hidden className="absolute -top-3 left-1/2 z-10 h-7 w-28 -translate-x-1/2 rotate-2 bg-pink/80" />
            <Image
              src="/photos/saffron-honey.webp"
              alt="Saffron Honey jar and box"
              width={1200}
              height={1600}
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="aspect-[4/5] w-full object-cover object-[50%_62%]"
            />
            <p className="hand absolute bottom-3 left-5 text-4xl">fresh jar, on repeat</p>
          </div>
          <Cutout name="art/belief" className="absolute -right-4 -bottom-10 hidden w-36 md:w-44 h-auto rotate-6 sm:block" sizes="180px" />
        </div>

        <div>
          <p className="typed text-pink-deep">Never run out of butter</p>
          <h2 className="display text-green mt-3 text-6xl md:text-8xl">
            Subscribe &amp; save {pct(SUBSCRIBE_SAVE)}
          </h2>
          <ol className="mt-10 grid gap-4">
            {steps.map((s, i) => (
              <li key={s.title} className="sheet flex items-center gap-5 p-4 md:p-5">
                <span className="hand w-8 shrink-0 text-5xl text-pink-deep">{i + 1}</span>
                <div className="flex-1">
                  <h3 className="typed text-xl">{s.title}</h3>
                  <p className="mt-1 text-lg leading-snug">{s.text}</p>
                </div>
                <Cutout name={s.art} className="hidden sm:block h-16 w-20 object-contain" sizes="80px" />
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/#shop" className="btn">
              Choose your spreads
            </Link>
            <p className="font-mono">Free delivery on orders over AED {FREE_DELIVERY_FROM}.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
