"use client";

import { createContext, useContext, useMemo } from "react";
import { collectionsFor, type Product } from "@/data/products";

type Catalog = {
  products: Product[];
  getProduct: (id: string) => Product | undefined;
  collections: ReturnType<typeof collectionsFor>;
  /** True when at least one spread has a Shopify subscription plan. */
  subscriptions: boolean;
  /** True when the basket and checkout are connected to Shopify. */
  ordering: boolean;
};

const CatalogContext = createContext<Catalog | null>(null);

export function CatalogProvider({ products, ordering, children }: { products: Product[]; ordering: boolean; children: React.ReactNode }) {
  const value = useMemo<Catalog>(
    () => ({
      products,
      getProduct: (id) => products.find((p) => p.id === id),
      collections: collectionsFor(products),
      subscriptions: products.some((p) => (p.plans?.length ?? 0) > 0),
      ordering,
    }),
    [products, ordering],
  );
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used inside <CatalogProvider>");
  return ctx;
}
