import Link from "next/link";
import { aed } from "@/data/offers";
import { unitOf, type Product } from "@/data/products";

/** Jar / butter stick choice for a flavour that comes in both. Each option is its own page. */
export default function FormatSwitch({ product, products }: { product: Product; products: Product[] }) {
  const base = product.base ?? product.id;
  const jar = products.find((p) => p.id === base && p.format !== "stick");
  const stick = products.find((p) => p.format === "stick" && p.base === base);
  if (!jar || !stick) return null;

  // Same pill style as the shop's filter buttons.
  return (
    <nav aria-label="Choose a format" className="mt-6">
      <p className="font-mono text-sm">Also comes as</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {[
          { p: jar, label: "Jar" },
          { p: stick, label: "Butter stick" },
        ].map(({ p, label }) => {
          const current = p.id === product.id;
          return (
            <Link
              key={p.id}
              href={`/spreads/${p.id}`}
              aria-current={current ? "page" : undefined}
              className={`typed inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-green px-4 transition-colors ${
                current ? "bg-green text-card" : "text-green hover:bg-butter"
              }`}
            >
              {label}
              <span className={`font-mono text-sm font-normal ${current ? "text-card/85" : "text-ink/70"}`}>
                {unitOf(p).replace(/ (jar|butter stick)$/, "")} &middot; {aed(p.price)}
                {p.available === false && " · sold out"}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
