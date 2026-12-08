import "server-only";

/**
 * Thin client for the Shopify Storefront API (headless).
 *
 * The store is shared with Dough & Co, so everything this site lists comes from
 * one collection (SHOPIFY_BRAND_COLLECTION, "the-daily-spread" by default).
 * Catalog reads are cached for a minute; cart calls are never cached.
 */

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const apiVersion = process.env.SHOPIFY_API_VERSION ?? "2026-07";

/** Products can be read without a token; carts and checkout need the Storefront token. */
export const canReadCatalog = Boolean(domain);
export const canOrder = Boolean(domain && token);

export const brandCollection = process.env.SHOPIFY_BRAND_COLLECTION ?? "the-daily-spread";

/** Carts are created for this country so checkout offers delivery there. */
export const shopCountry = process.env.SHOPIFY_COUNTRY ?? "AE";

type Amount = { amount: string };

async function shopifyFetch<T>(query: string, variables: Record<string, unknown> = {}, { cache = true } = {}): Promise<T> {
  if (!domain) throw new Error("Shopify is not configured (see .env.example)");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["X-Shopify-Storefront-Access-Token"] = token;

  const res = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
    ...(cache ? { next: { revalidate: 60, tags: ["shopify"] } } : { cache: "no-store" as const }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || json.errors) {
    const detail = json?.errors?.map((e: { message: string }) => e.message).join("; ");
    throw new Error(`Shopify request failed (${res.status}): ${detail ?? res.statusText}`);
  }
  return json.data as T;
}

/* ── Catalog ─────────────────────────────────────────────── */

export type ShopifyProduct = {
  handle: string;
  title: string;
  descriptionHtml: string;
  productType: string;
  availableForSale: boolean;
  featuredImage: { url: string } | null;
  priceRange: { minVariantPrice: Amount & { currencyCode: string } };
  variants: { nodes: { id: string; availableForSale: boolean; price: Amount }[] };
  sellingPlanGroups: {
    nodes: {
      sellingPlans: {
        nodes: {
          id: string;
          name: string;
          priceAdjustments: { adjustmentValue: { __typename: string; adjustmentPercentage?: number } }[];
        }[];
      };
    }[];
  };
  collections: { nodes: { handle: string }[] };
};

export async function fetchBrandProducts() {
  const data = await shopifyFetch<{ collection: { products: { nodes: ShopifyProduct[] } } | null }>(
    /* GraphQL */ `
      query BrandProducts($handle: String!) {
        collection(handle: $handle) {
          products(first: 250) {
            nodes {
              handle
              title
              descriptionHtml
              productType
              availableForSale
              featuredImage { url }
              priceRange { minVariantPrice { amount currencyCode } }
              variants(first: 1) { nodes { id availableForSale price { amount } } }
              sellingPlanGroups(first: 5) {
                nodes {
                  sellingPlans(first: 10) {
                    nodes {
                      id
                      name
                      priceAdjustments {
                        adjustmentValue {
                          __typename
                          ... on SellingPlanPercentagePriceAdjustment { adjustmentPercentage }
                        }
                      }
                    }
                  }
                }
              }
              collections(first: 20) { nodes { handle } }
            }
          }
        }
      }
    `,
    { handle: brandCollection },
  );
  // A product must really be in this brand's collection (never another brand's).
  return (data.collection?.products.nodes ?? []).filter((p) => p.collections.nodes.some((c) => c.handle === brandCollection));
}

/* ── Cart ────────────────────────────────────────────────── */

const CART_FIELDS = /* GraphQL */ `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    buyerIdentity { countryCode }
    cost { subtotalAmount { amount } totalAmount { amount } }
    discountCodes { code applicable }
    discountAllocations { discountedAmount { amount } }
    lines(first: 100) {
      nodes {
        id
        quantity
        cost { totalAmount { amount } subtotalAmount { amount } amountPerQuantity { amount } }
        discountAllocations { discountedAmount { amount } }
        sellingPlanAllocation { sellingPlan { id name } }
        merchandise {
          ... on ProductVariant {
            id
            image { url }
            product { handle title }
          }
        }
      }
    }
  }
`;

type ShopifyCart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  buyerIdentity: { countryCode: string | null };
  cost: { subtotalAmount: Amount; totalAmount: Amount };
  discountCodes: { code: string; applicable: boolean }[];
  discountAllocations: { discountedAmount: Amount }[];
  lines: {
    nodes: {
      id: string;
      quantity: number;
      cost: { totalAmount: Amount; subtotalAmount: Amount; amountPerQuantity: Amount };
      discountAllocations: { discountedAmount: Amount }[];
      sellingPlanAllocation: { sellingPlan: { id: string; name: string } } | null;
      merchandise: { id: string; image: { url: string } | null; product: { handle: string; title: string } };
    }[];
  };
};

export type CartLine = {
  id: string;
  quantity: number;
  handle: string;
  title: string;
  image: string | null;
  /** Price of one jar before discounts. */
  unitPrice: number;
  /** Line total before discounts. */
  subtotal: number;
  /** Line total after discounts. */
  total: number;
  plan: { id: string; name: string } | null;
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  country: string | null;
  /** Before discounts. */
  subtotal: number;
  /** After discounts, before delivery. */
  total: number;
  discount: number;
  codes: { code: string; applicable: boolean }[];
  lines: CartLine[];
};

const num = (a: Amount) => Number(a.amount);

function toCart(c: ShopifyCart): Cart {
  const lines = c.lines.nodes.map((l) => ({
    id: l.id,
    quantity: l.quantity,
    handle: l.merchandise.product.handle,
    title: l.merchandise.product.title,
    image: l.merchandise.image?.url ?? null,
    unitPrice: num(l.cost.amountPerQuantity),
    subtotal: num(l.cost.subtotalAmount),
    total: num(l.cost.totalAmount),
    plan: l.sellingPlanAllocation?.sellingPlan ?? null,
  }));
  const subtotal = lines.reduce((s, l) => s + l.subtotal, 0);
  const total = num(c.cost.totalAmount);
  return {
    id: c.id,
    checkoutUrl: c.checkoutUrl,
    totalQuantity: c.totalQuantity,
    country: c.buyerIdentity.countryCode,
    subtotal,
    total,
    discount: Math.max(0, Math.round((subtotal - total) * 100) / 100),
    codes: c.discountCodes,
    lines,
  };
}

type Payload = { cart: ShopifyCart | null; userErrors: { message: string }[] };

function unwrap(p: Payload) {
  if (p.userErrors.length) throw new Error(p.userErrors.map((e) => e.message).join("; "));
  if (!p.cart) throw new Error("Shopify returned no cart");
  return toCart(p.cart);
}

export type LineInput = { merchandiseId: string; quantity: number; sellingPlanId?: string };

export async function getCart(cartId: string) {
  const d = await shopifyFetch<{ cart: ShopifyCart | null }>(`${CART_FIELDS} query Cart($id: ID!) { cart(id: $id) { ...CartFields } }`, { id: cartId }, { cache: false });
  return d.cart ? toCart(d.cart) : null;
}

export async function createCart(lines: LineInput[], discountCodes: string[] = []) {
  const d = await shopifyFetch<{ cartCreate: Payload }>(
    `${CART_FIELDS}
    mutation CartCreate($lines: [CartLineInput!], $country: CountryCode!, $codes: [String!]) {
      cartCreate(input: { lines: $lines, buyerIdentity: { countryCode: $country }, discountCodes: $codes }) {
        cart { ...CartFields }
        userErrors { message }
      }
    }`,
    { lines, country: shopCountry, codes: discountCodes },
    { cache: false },
  );
  return unwrap(d.cartCreate);
}

export async function setCartCountry(cartId: string) {
  const d = await shopifyFetch<{ cartBuyerIdentityUpdate: Payload }>(
    `${CART_FIELDS}
    mutation SetCountry($id: ID!, $country: CountryCode!) {
      cartBuyerIdentityUpdate(cartId: $id, buyerIdentity: { countryCode: $country }) { cart { ...CartFields } userErrors { message } }
    }`,
    { id: cartId, country: shopCountry },
    { cache: false },
  );
  return unwrap(d.cartBuyerIdentityUpdate);
}

export async function addCartLines(cartId: string, lines: LineInput[]) {
  const d = await shopifyFetch<{ cartLinesAdd: Payload }>(
    `${CART_FIELDS}
    mutation Add($id: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $id, lines: $lines) { cart { ...CartFields } userErrors { message } } }`,
    { id: cartId, lines },
    { cache: false },
  );
  return unwrap(d.cartLinesAdd);
}

export async function updateCartLines(cartId: string, lines: { id: string; quantity: number }[]) {
  const d = await shopifyFetch<{ cartLinesUpdate: Payload }>(
    `${CART_FIELDS}
    mutation Update($id: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $id, lines: $lines) { cart { ...CartFields } userErrors { message } } }`,
    { id: cartId, lines },
    { cache: false },
  );
  return unwrap(d.cartLinesUpdate);
}

export async function setDiscountCodes(cartId: string, codes: string[]) {
  const d = await shopifyFetch<{ cartDiscountCodesUpdate: Payload }>(
    `${CART_FIELDS}
    mutation Codes($id: ID!, $codes: [String!]!) { cartDiscountCodesUpdate(cartId: $id, discountCodes: $codes) { cart { ...CartFields } userErrors { message } } }`,
    { id: cartId, codes },
    { cache: false },
  );
  return unwrap(d.cartDiscountCodesUpdate);
}

/* ── Checkout hand-off ───────────────────────────────────── */

export type DeliveryAddress = {
  firstName: string;
  lastName: string;
  address1: string;
  address2?: string;
  city: string;
  /** Shopify province code, e.g. "DU" for Dubai. */
  provinceCode: string;
  phone?: string;
};

/** Contact details Shopify's checkout opens with. Phone must be E.164 (+9715…). */
export async function setBuyerContact(cartId: string, contact: { email: string; phone?: string }) {
  const d = await shopifyFetch<{ cartBuyerIdentityUpdate: Payload }>(
    `${CART_FIELDS}
    mutation Contact($id: ID!, $identity: CartBuyerIdentityInput!) {
      cartBuyerIdentityUpdate(cartId: $id, buyerIdentity: $identity) { cart { ...CartFields } userErrors { message } }
    }`,
    { id: cartId, identity: { email: contact.email, countryCode: shopCountry, ...(contact.phone ? { phone: contact.phone } : {}) } },
    { cache: false },
  );
  return unwrap(d.cartBuyerIdentityUpdate);
}

/** Replaces the cart's delivery address, so checkout opens with it filled in. */
export async function setDeliveryAddress(cartId: string, a: DeliveryAddress) {
  const d = await shopifyFetch<{ cartDeliveryAddressesReplace: Payload }>(
    `${CART_FIELDS}
    mutation Address($id: ID!, $addresses: [CartSelectableAddressInput!]!) {
      cartDeliveryAddressesReplace(cartId: $id, addresses: $addresses) { cart { ...CartFields } userErrors { message } }
    }`,
    {
      id: cartId,
      addresses: [
        {
          selected: true,
          address: {
            deliveryAddress: {
              firstName: a.firstName,
              lastName: a.lastName,
              address1: a.address1,
              ...(a.address2 ? { address2: a.address2 } : {}),
              city: a.city,
              provinceCode: a.provinceCode,
              countryCode: shopCountry,
              ...(a.phone ? { phone: a.phone } : {}),
            },
          },
        },
      ],
    },
    { cache: false },
  );
  return unwrap(d.cartDeliveryAddressesReplace);
}

/** Order note (delivery instructions), shown on the order in Shopify. */
export async function setCartNote(cartId: string, note: string) {
  const d = await shopifyFetch<{ cartNoteUpdate: Payload }>(
    `${CART_FIELDS}
    mutation Note($id: ID!, $note: String!) { cartNoteUpdate(cartId: $id, note: $note) { cart { ...CartFields } userErrors { message } } }`,
    { id: cartId, note },
    { cache: false },
  );
  return unwrap(d.cartNoteUpdate);
}
