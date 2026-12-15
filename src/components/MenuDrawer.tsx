"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, LoaderCircle, Plus } from "lucide-react";
import ProductArt from "./ProductArt";
import Price from "./Price";
import Drawer from "./Drawer";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { pct, SUBSCRIBE_SAVE } from "@/data/offers";
import { setShopFilter, shopHref } from "@/lib/shop-filter";

type MenuLink = { href: string; label: string; filter?: string };

const links: MenuLink[] = [
  { href: shopHref(), label: "All the spreads", filter: "all" },
  { href: shopHref("jars"), label: "Jars", filter: "jars" },
  { href: shopHref("sticks"), label: "Butter sticks", filter: "sticks" },
  { href: "/#process", label: "How we make it" },
  { href: "/#butter-club", label: "The Butter Club" },
  { href: "/#secrets", label: "Delivery & help" },
];

export default function MenuDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const { products, collections, subscriptions } = useCatalog();
  const menuLinks = subscriptions
    ? [...links.slice(0, 3), { href: "/#subscribe", label: `Subscribe & save ${pct(SUBSCRIBE_SAVE)}` }, ...links.slice(3)]
    : links;
  const pathname = usePathname();

  const openQuiz = () => {
    onClose();
    if (pathname === "/") window.dispatchEvent(new CustomEvent("open-mood-quiz"));
    else window.location.href = "/?open-quiz=true";
  };

  return (
    <Drawer open={open} onClose={onClose} side="left" title="On the menu">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-8">
        <nav aria-label="Main" className="grid gap-1 py-5 border-b-2 border-dashed border-ink/25">
          {menuLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={(e) => {
                // Already on the homepage: just switch the shop filter and scroll to it.
                if (l.filter && pathname === "/") {
                  e.preventDefault();
                  setShopFilter({ collection: l.filter, pairing: "anything" }, true);
                }
                onClose();
              }}
              className="typed text-lg py-2 hover:text-pink-deep"
            >
              {l.label}
            </Link>
          ))}
          <button type="button" onClick={openQuiz} className="typed text-lg py-2 text-left hover:text-pink-deep">
            Which spread are you?
          </button>
          <Link href="/account" prefetch={false} onClick={onClose} className="typed text-lg py-2 hover:text-pink-deep">
            My account
          </Link>
        </nav>

        {collections.map((c) => (
          <section key={c.id} className="pt-6">
            <h3 className="typed text-green">{c.label}</h3>
            <ul className="mt-3 grid gap-2.5">
              {products
                .filter((p) => p.tags.includes(c.tag))
                .map((p) => (
                  <li key={p.id} className="sheet flex items-center gap-3 p-2 pr-3">
                    <Link href={`/spreads/${p.id}`} onClick={onClose} className="flex flex-1 items-center gap-3 min-w-0 group">
                      <span className="relative size-14 shrink-0 overflow-hidden rounded-sm">
                        <ProductArt product={p} variant="thumb" sizes="56px" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold leading-tight group-hover:text-pink-deep">{p.name}</span>
                        <span className="typed text-sm">
                          <Price product={p} />
                        </span>
                      </span>
                    </Link>
                    <button
                      type="button"
                      className={`grid place-items-center size-11 rounded-full border-2 transition-colors ${
                        added === p.id ? "border-pink-deep bg-pink-deep text-card" : "border-green text-green hover:bg-green hover:text-card"
                      }`}
                      aria-label={added === p.id ? `${p.name} added to basket` : `Add ${p.name} to basket`}
                      aria-busy={adding === p.id}
                      disabled={adding === p.id}
                      onClick={async () => {
                        setAdding(p.id);
                        const ok = await addToCart(p);
                        setAdding(null);
                        if (!ok) return;
                        setAdded(p.id);
                        setTimeout(() => setAdded((id) => (id === p.id ? null : id)), 2500);
                      }}
                    >
                      {adding === p.id ? (
                        <LoaderCircle className="size-5 animate-spin" />
                      ) : added === p.id ? (
                        <Check className="size-5" strokeWidth={3} />
                      ) : (
                        <Plus className="size-5" />
                      )}
                    </button>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </Drawer>
  );
}
