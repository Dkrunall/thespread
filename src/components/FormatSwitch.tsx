import Link from "next/link";
import { aed } from "@/data/offers";
import { unitOf, type Product } from "@/data/products";

/** Jar / butter stick choice for a flavour that comes in both. Each option is its own page. */
export default function FormatSwitch({ product, products }: { product: Product; products: Product[] }) {
  const base = product.base ?? product.id;
  const jar = products.find((p) => p.id === base && p.format !== "stick");
  const stick = products.find((p) => p.format === "stick" && p.base === base);
  if (!jar || !stick) return null;

  return (
    <nav aria-label="Choose a format" className="mt-6">
      <p className="font-mono text-sm">Also comes as</p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:max-w-md">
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
              className={`rounded-sm border-2 px-4 py-3 transition-colors ${
                current ? "border-green bg-butter/45" : "border-ink/25 bg-white hover:border-green"
              }`}
            >
              <span className="typed block">{label}</span>
              <span className="font-mono text-sm text-ink/75">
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
