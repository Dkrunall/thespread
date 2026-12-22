"use client";

import ProductCard from "./ProductCard";
import { useCatalog } from "@/context/CatalogContext";
import { flavourOf, isJar, pairings } from "@/data/products";
import { setShopFilter, useShopFilter } from "@/lib/shop-filter";

export default function ProductGrid() {
  const { products, collections } = useCatalog();
  // Kept in the address, so Back from a product returns to the same filters.
  const { collection, pairing } = useShopFilter();
  const setCollection = (c: string) => setShopFilter({ collection: c });
  const setPairing = (p: string) => setShopFilter({ pairing: p });

  const jarsCount = products.filter(isJar).length;
  const filters = [{ id: "all", label: `All ${products.length}` }, { id: "jars", label: `Jars` }, ...collections];
  const tag = collections.find((c) => c.id === collection)?.tag;
  const pair = pairings.find((p) => p.id === pairing);
  const shown = products.filter(
    (p) =>
      (collection === "jars" ? isJar(p) : !tag || p.tags.includes(tag)) &&
      (!pair || pair.pairsWith.includes(flavourOf(p))),
  );
  const noun = shown.every((p) => p.format === "bread") ? "bake" : shown.some((p) => p.format === "bread") ? "item" : "spread";
  const filtered = collection !== "all" || pairing !== "anything";
  const reset = () => setShopFilter({ collection: "all", pairing: "anything" });

  return (
    <section id="shop" className="relative z-20 mx-auto w-[calc(100%-1.5rem)] md:w-[94vw] max-w-[1400px] rounded-3xl md:rounded-[2.5rem] bg-card shadow-lift border-2 border-dashed border-ink/15">
      <div className="mx-auto max-w-[1400px] px-5 md:px-12 py-16 md:py-24">
        <h2 className="display text-green text-6xl md:text-8xl">The daily menu</h2>

        <div className="mt-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by collection">
            {filters.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={collection === c.id}
                onClick={() => setCollection(c.id)}
                className="typed min-h-11 rounded-full border-2 border-green px-4 text-green transition-colors hover:bg-butter aria-pressed:bg-green aria-pressed:text-card"
              >
                {c.label}
                {c.id === "jars" && <span className="sr-only"> ({jarsCount})</span>}
              </button>
            ))}
            {filtered && (
              <button type="button" onClick={reset} className="typed min-h-11 px-2 text-pink-deep underline underline-offset-4 hover:text-green">
                Clear filters
              </button>
            )}
          </div>
          <label className="flex flex-wrap items-baseline gap-x-3 text-xl md:text-2xl">
            <span>I’m having it on</span>
            <select
              value={pairing}
              onChange={(e) => setPairing(e.target.value)}
              className="hand min-h-11 cursor-pointer border-b-2 border-pink-deep bg-transparent pr-2 text-4xl text-pink-deep"
            >
              <option value="anything">anything</option>
              {pairings.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="typed mt-6 text-sm text-ink/70" aria-live="polite">
          {shown.length} {noun}
          {shown.length === 1 ? "" : "s"} shown
        </p>
        {shown.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-7">
            {shown.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        ) : (
          <div className="mt-10 py-16 text-center">
            <p className="hand text-4xl">Nothing in that corner of the fridge.</p>
            <button type="button" className="btn mt-6" onClick={reset}>
              Show all spreads
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
