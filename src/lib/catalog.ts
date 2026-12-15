import "server-only";
import { seoName } from "@/data/seo";
import { canReadCatalog, fetchBrandProducts, type ShopifyProduct } from "@/lib/shopify";
import { catalogue, products as localProducts, type Product, type SellingPlan } from "@/data/products";

/**
 * Every page's product list.
 *
 * With Shopify connected, Shopify decides what is on sale and its name, price,
 * description, availability and subscription plans. This site adds its own look
 * (colour, collection, illustrations, pairings) by matching the Shopify handle to
 * src/data/products.ts. A product added in Shopify that the site doesn't know yet
 * still shows, with its Shopify photo and defaults.
 *
 * Without Shopify (no SHOPIFY_STORE_DOMAIN) the local list is used.
 */

const DEFAULT_LOOK = { color: "#BDD39E", imageBg: "bg-lime", category: "specialty" as const };

/** First paragraph of Shopify's description, as plain text. */
function firstParagraph(html: string) {
  const first = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? html;
  return first
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&rsquo;/g, "’")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function plansOf(p: ShopifyProduct): SellingPlan[] {
  return p.sellingPlanGroups.nodes.flatMap((g) =>
    g.sellingPlans.nodes.map((plan) => {
      const pct = plan.priceAdjustments.find((a) => a.adjustmentValue.__typename === "SellingPlanPercentagePriceAdjustment")?.adjustmentValue
        .adjustmentPercentage;
      return { id: plan.id, name: plan.name, off: pct ? pct / 100 : 0 };
    }),
  );
}

const GRAMS_PER: Record<string, number> = { GRAMS: 1, KILOGRAMS: 1000, OUNCES: 28.3495, POUNDS: 453.592 };

/** The variant's weight in Shopify, in grams; undefined when it isn't filled in. */
export function gramsOf(v: ShopifyProduct["variants"]["nodes"][number] | undefined) {
  if (!v?.weight) return undefined;
  return Math.round(v.weight * (GRAMS_PER[v.weightUnit] ?? 1));
}

function fromShopify(p: ShopifyProduct): Product {
  const local = catalogue.find((l) => l.id === p.handle);
  const variant = p.variants.nodes[0];
  const price = Number(variant?.price.amount ?? p.priceRange.minVariantPrice.amount);
  // Shopify's compare-at price when it is set above the price, else the site's price list.
  const compareAt = [Number(variant?.compareAtPrice?.amount), local?.compareAt].find((n) => n && n > price);
  return {
    ...(local ?? { ...DEFAULT_LOOK, tags: p.productType ? [p.productType] : [] }),
    id: p.handle,
    // Search-friendly name ("Garlic Herb Butter"); Shopify keeps its own title for checkout and emails.
    name: (local && seoName(local)) || p.title,
    price,
    compareAt,
    description: firstParagraph(p.descriptionHtml) || local?.description || "",
    variantId: variant?.id,
    shopifyId: Number(p.id.split("/").pop()) || undefined,
    available: p.availableForSale && Boolean(variant?.availableForSale),
    image: p.featuredImage?.url,
    plans: plansOf(p),
    grams: gramsOf(variant) ?? local?.grams,
  };
}

export async function getCatalog(): Promise<Product[]> {
  if (!canReadCatalog) return localProducts;
  try {
    const shop = (await fetchBrandProducts()).map(fromShopify);
    // Keep the site's own order (it numbers the jars); new products go last.
    const order = (id: string) => {
      const i = catalogue.findIndex((p) => p.id === id);
      return i === -1 ? Number.MAX_SAFE_INTEGER : i;
    };
    return shop.sort((a, b) => order(a.id) - order(b.id));
  } catch (e) {
    // Never take the whole site down because Shopify had a hiccup.
    console.error("Could not load products from Shopify; using the local list", e);
    return localProducts;
  }
}
