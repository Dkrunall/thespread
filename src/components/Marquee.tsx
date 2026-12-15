"use client";

import { useCatalog } from "@/context/CatalogContext";
import { FREE_DELIVERY_FROM, pct, SUBSCRIBE_SAVE } from "@/data/offers";

const baseItems = [
  `Free delivery over AED ${FREE_DELIVERY_FROM}`,
  "Made in Dubai",
  "Small batches",
  "Zero preservatives",
  "Local A2 butter",
];

/** Scrolling strip of promises. With `top` it is the slim banner above the header. */
export default function Marquee({ top = false }: { top?: boolean }) {
  const { subscriptions } = useCatalog();
  const items = subscriptions ? [baseItems[0], `Subscribe & save ${pct(SUBSCRIBE_SAVE)}`, ...baseItems.slice(1)] : baseItems;
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((t) => (
        <li key={t} className="typed flex items-center whitespace-nowrap text-butter">
          <span className={`uppercase tracking-wider ${top ? "px-5 md:px-7 text-sm md:text-base" : "px-6 md:px-8 text-base md:text-lg"}`}>{t}</span>
          <span aria-hidden className="text-pink">✦</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={`overflow-hidden bg-green ${top ? "relative z-50 flex h-9 items-center" : "py-3.5 md:py-4"}`}>
      <div className="marquee flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
