import "server-only";
import { adminFetch, adminUrl, isAdminConfigured, numericId } from "@/lib/shopify-admin";
import { fetchBrandProducts, PIN_LINK, type ShopifyProduct } from "@/lib/shopify";
import { gramsOf } from "@/lib/catalog";
import { catalogue } from "@/data/products";
import type { DashboardData, DashCheckout, DashLine, DashOrder, DashProduct } from "./types";

/**
 * Everything the staff dashboard shows, for The Daily Spread only.
 *
 * The Shopify store is shared with Dough & Co, so an order counts when it has at
 * least one product from the-daily-spread collection, and only those lines count
 * towards sales. Orders are synced incrementally (only what changed since the last
 * look) so checking every 15 seconds stays cheap.
 */

const DAY = 24 * 60 * 60 * 1000;
/** Dubai is UTC+4 all year. */
const DUBAI = 4 * 60 * 60 * 1000;
const ORDER_DAYS = 30;
const CHECKOUT_DAYS = 14;

const money = (m?: { shopMoney: { amount: string } } | null) => Number(m?.shopMoney.amount ?? 0);
const short = (iso: string) => iso.slice(0, 19) + "Z";

/* ── Products ─────────────────────────────────────────────── */

type AdminProduct = { id: string; status: string; totalInventory: number | null; tracksInventory: boolean | null } | null;

let productCache: { at: number; products: ShopifyProduct[]; admin: Map<string, NonNullable<AdminProduct>>; warnings: string[] } | null = null;

async function loadProducts() {
  if (productCache && Date.now() - productCache.at < 60_000) return productCache;
  const products = await fetchBrandProducts();
  const { data, warnings } = await adminFetch<{ nodes: AdminProduct[] }>(
    /* GraphQL */ `query Products($ids: [ID!]!) { nodes(ids: $ids) { ... on Product { id status totalInventory tracksInventory } } }`,
    { ids: products.map((p) => p.id) },
  ).catch((e: Error) => ({ data: null, warnings: [e.message] }));
  const admin = new Map((data?.nodes ?? []).filter((n): n is NonNullable<AdminProduct> => Boolean(n?.id)).map((n) => [n.id, n]));
  productCache = { at: Date.now(), products, admin, warnings };
  return productCache;
}

/* ── Orders ───────────────────────────────────────────────── */

type AdminOrder = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
  displayFinancialStatus: string | null;
  displayFulfillmentStatus: string;
  currentTotalPriceSet: { shopMoney: { amount: string } };
  email: string | null;
  phone: string | null;
  note: string | null;
  customer: { displayName: string } | null;
  shippingAddress: { name: string | null; address1: string | null; address2: string | null; city: string | null; province: string | null; phone: string | null } | null;
  customAttributes: { key: string; value: string | null }[];
  lineItems: { nodes: { title: string; quantity: number; product: { id: string } | null; discountedTotalSet: { shopMoney: { amount: string } } }[] };
};

const ORDER_QUERY = /* GraphQL */ `
  query Orders($q: String!, $after: String) {
    orders(first: 25, after: $after, query: $q, sortKey: UPDATED_AT, reverse: true) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id name createdAt updatedAt cancelledAt
        displayFinancialStatus displayFulfillmentStatus
        currentTotalPriceSet { shopMoney { amount } }
        email phone note
        customer { displayName }
        shippingAddress { name address1 address2 city province phone }
        customAttributes { key value }
        lineItems(first: 10) { nodes { title quantity product { id } discountedTotalSet { shopMoney { amount } } } }
      }
    }
  }
`;

const orderStore = { orders: new Map<string, AdminOrder>(), synced: 0, full: 0, warnings: [] as string[] };
let syncing: Promise<void> | null = null;

async function fetchOrders(q: string, maxPages: number) {
  const found: AdminOrder[] = [];
  const warnings: string[] = [];
  let after: string | null = null;
  for (let page = 0; page < maxPages; page++) {
    const res: Awaited<ReturnType<typeof adminFetch<{ orders: { pageInfo: { hasNextPage: boolean; endCursor: string }; nodes: AdminOrder[] } }>>> =
      await adminFetch(ORDER_QUERY, { q, after });
    warnings.push(...res.warnings);
    if (!res.data) break;
    found.push(...res.data.orders.nodes);
    if (!res.data.orders.pageInfo.hasNextPage) break;
    after = res.data.orders.pageInfo.endCursor;
  }
  return { found, warnings };
}

/** Full load every 10 minutes; in between, only orders updated since the last look. */
async function syncOrders() {
  const now = Date.now();
  const full = now - orderStore.full > 10 * 60_000;
  const since = full ? new Date(now - ORDER_DAYS * DAY) : new Date(orderStore.synced - 60_000);
  const { found, warnings } = await fetchOrders(full ? `created_at:>='${short(since.toISOString())}'` : `updated_at:>='${short(since.toISOString())}'`, full ? 40 : 8);
  if (full) {
    orderStore.orders.clear();
    orderStore.full = now;
  }
  for (const o of found) orderStore.orders.set(o.id, o);
  orderStore.synced = now;
  orderStore.warnings = [...new Set(warnings)];
}

async function loadOrders() {
  if (Date.now() - orderStore.synced > 10_000) {
    syncing ??= syncOrders().finally(() => (syncing = null));
    await syncing;
  }
  const cutoff = Date.now() - ORDER_DAYS * DAY;
  return { orders: [...orderStore.orders.values()].filter((o) => Date.parse(o.createdAt) >= cutoff), warnings: orderStore.warnings };
}

/* ── Abandoned checkouts ─────────────────────────────────── */

type AdminCheckout = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  totalPriceSet: { shopMoney: { amount: string } };
  customer: { displayName: string; defaultEmailAddress: { emailAddress: string } | null; defaultPhoneNumber: { phoneNumber: string } | null } | null;
  lineItems: { nodes: { title: string | null; quantity: number; product: { id: string } | null; discountedTotalPriceSet: { shopMoney: { amount: string } } }[] };
};

let checkoutCache: { at: number; checkouts: AdminCheckout[]; warnings: string[] } | null = null;

async function loadCheckouts() {
  if (checkoutCache && Date.now() - checkoutCache.at < 30_000) return checkoutCache;
  const since = short(new Date(Date.now() - CHECKOUT_DAYS * DAY).toISOString());
  try {
    const checkouts: AdminCheckout[] = [];
    const warnings: string[] = [];
    let after: string | null = null;
    for (let page = 0; page < 4; page++) {
      const res: Awaited<ReturnType<typeof adminFetch<{ abandonedCheckouts: { pageInfo: { hasNextPage: boolean; endCursor: string }; nodes: AdminCheckout[] } }>>> =
        await adminFetch(
          /* GraphQL */ `
          query Checkouts($q: String!, $after: String) {
            abandonedCheckouts(first: 25, after: $after, query: $q, sortKey: CREATED_AT, reverse: true) {
              pageInfo { hasNextPage endCursor }
              nodes {
                id name createdAt updatedAt completedAt
                totalPriceSet { shopMoney { amount } }
                customer { displayName defaultEmailAddress { emailAddress } defaultPhoneNumber { phoneNumber } }
                lineItems(first: 10) { nodes { title quantity product { id } discountedTotalPriceSet { shopMoney { amount } } } }
              }
            }
          }
        `,
          { q: `created_at:>='${since}'`, after },
        );
      warnings.push(...res.warnings);
      if (!res.data) break;
      checkouts.push(...res.data.abandonedCheckouts.nodes);
      if (!res.data.abandonedCheckouts.pageInfo.hasNextPage) break;
      after = res.data.abandonedCheckouts.pageInfo.endCursor;
    }
    checkoutCache = { at: Date.now(), checkouts, warnings: [...new Set(warnings)] };
  } catch (e) {
    checkoutCache = { at: Date.now(), checkouts: [], warnings: [`Abandoned checkouts: ${(e as Error).message}`] };
  }
  return checkoutCache;
}

/* ── Putting it together ─────────────────────────────────── */

const ok = (status: string | null) => ["PAID", "PARTIALLY_PAID", "PARTIALLY_REFUNDED", "AUTHORIZED"].includes(status ?? "");

function address(a: AdminOrder["shippingAddress"]) {
  if (!a) return null;
  return [a.address1, a.address2, a.city, a.province].filter(Boolean).join(", ") || null;
}

function toOrder(o: AdminOrder, ours: Set<string>): DashOrder | null {
  const lines: DashLine[] = o.lineItems.nodes.map((l) => ({
    title: l.title,
    quantity: l.quantity,
    total: money(l.discountedTotalSet),
    ours: Boolean(l.product && ours.has(l.product.id)),
  }));
  if (!lines.some((l) => l.ours)) return null;
  return {
    id: o.id,
    name: o.name,
    createdAt: o.createdAt,
    cancelled: Boolean(o.cancelledAt),
    payment: o.displayFinancialStatus,
    fulfilment: o.displayFulfillmentStatus,
    customer: o.customer?.displayName ?? o.shippingAddress?.name ?? null,
    email: o.email,
    phone: o.phone ?? o.shippingAddress?.phone ?? null,
    address: address(o.shippingAddress),
    pin: o.customAttributes.find((a) => a.key === PIN_LINK)?.value ?? null,
    note: o.note,
    lines,
    ourTotal: lines.filter((l) => l.ours).reduce((s, l) => s + l.total, 0),
    orderTotal: money(o.currentTotalPriceSet),
    mixed: lines.some((l) => !l.ours),
    counts: !o.cancelledAt && ok(o.displayFinancialStatus),
    adminLink: `${adminUrl}/orders/${numericId(o.id)}`,
  };
}

function toCheckout(c: AdminCheckout, ours: Set<string>): DashCheckout | null {
  const lines: DashLine[] = c.lineItems.nodes.map((l) => ({
    title: l.title ?? "Item",
    quantity: l.quantity,
    total: money(l.discountedTotalPriceSet),
    ours: Boolean(l.product && ours.has(l.product.id)),
  }));
  if (!lines.some((l) => l.ours)) return null;
  return {
    id: c.id,
    name: c.name,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
    recovered: Boolean(c.completedAt),
    customer: c.customer?.displayName ?? null,
    email: c.customer?.defaultEmailAddress?.emailAddress ?? null,
    phone: c.customer?.defaultPhoneNumber?.phoneNumber ?? null,
    lines,
    total: money(c.totalPriceSet),
    adminLink: `${adminUrl}/checkouts/${numericId(c.id)}`,
  };
}

/** Start of today in Dubai, as a UTC timestamp. */
const dubaiDayStart = (now: number) => Math.floor((now + DUBAI) / DAY) * DAY - DUBAI;

export function summarise(orders: DashOrder[], checkouts: DashCheckout[], products: DashProduct[], now = Date.now()): DashboardData["stats"] {
  const today = dubaiDayStart(now);
  const counted = orders.filter((o) => o.counts);
  const within = (from: number) => {
    const list = counted.filter((o) => Date.parse(o.createdAt) >= from);
    return { sales: list.reduce((s, o) => s + o.ourTotal, 0), orders: list.length };
  };
  const month = within(today - 29 * DAY);
  const open = checkouts.filter((c) => !c.recovered && Date.parse(c.createdAt) >= today - 6 * DAY);
  return {
    today: within(today),
    week: within(today - 6 * DAY),
    month,
    average: month.orders ? month.sales / month.orders : 0,
    toSend: counted.filter((o) => o.fulfilment !== "FULFILLED").length,
    abandoned: { count: open.length, value: open.reduce((s, c) => s + c.total, 0) },
    top: [...products].sort((a, b) => b.sold30 - a.sold30).filter((p) => p.sold30 > 0).slice(0, 5).map((p) => ({ title: p.title, quantity: p.sold30 })),
  };
}

function productRows(products: ShopifyProduct[], admin: Map<string, NonNullable<AdminProduct>>, orders: DashOrder[], rawOrders: AdminOrder[]) {
  const counted = new Set(orders.filter((o) => o.counts).map((o) => o.id));
  const sold = new Map<string, { quantity: number; revenue: number }>();
  for (const o of rawOrders) {
    if (!counted.has(o.id)) continue;
    for (const l of o.lineItems.nodes) {
      if (!l.product) continue;
      const s = sold.get(l.product.id) ?? { quantity: 0, revenue: 0 };
      s.quantity += l.quantity;
      s.revenue += money(l.discountedTotalSet);
      sold.set(l.product.id, s);
    }
  }
  return products.map((p): DashProduct => {
    const v = p.variants.nodes[0];
    const grams = gramsOf(v) ?? null;
    const a = admin.get(p.id);
    const stick = p.handle.endsWith("-stick");
    const issues: string[] = [];
    const said = p.descriptionHtml.match(/(\d+)\s?g\s+(?:jar|stick)/i)?.[1];
    if (!grams) issues.push("No weight set in Shopify");
    else if (said && Number(said) !== grams) issues.push(`Description says ${said}g but weight is ${grams}g`);
    if (a && a.tracksInventory && (a.totalInventory ?? 0) <= 5) issues.push(`Low stock: ${a.totalInventory ?? 0} left`);
    const s = sold.get(p.id) ?? { quantity: 0, revenue: 0 };
    return {
      id: p.id,
      handle: p.handle,
      title: p.title,
      kind: stick ? "Butter stick" : "Jar",
      price: Number(v?.price.amount ?? 0),
      grams,
      available: p.availableForSale && Boolean(v?.availableForSale),
      status: a?.status ?? null,
      inventory: a?.tracksInventory ? (a.totalInventory ?? 0) : null,
      tracked: a ? Boolean(a.tracksInventory) : null,
      sold30: s.quantity,
      revenue30: s.revenue,
      issues,
      adminLink: `${adminUrl}/products/${numericId(p.id)}`,
      siteLink: `/spreads/${p.handle}`,
    };
  });
}

const order = (handle: string) => {
  const i = catalogue.findIndex((p) => p.id === handle);
  return i === -1 ? 999 : i;
};

export async function getDashboard(): Promise<DashboardData> {
  const build = process.env.DASHBOARD_BUILD ?? "dev";
  if (!isAdminConfigured) {
    if (process.env.NODE_ENV !== "production") {
      const { sampleDashboard } = await import("./sample");
      return { ...sampleDashboard(), build };
    }
    return { mode: "setup", build, generatedAt: new Date().toISOString(), stats: summarise([], [], []), orders: [], checkouts: [], products: [], warnings: [] };
  }

  const [{ products, admin, warnings: pw }, { orders: raw, warnings: ow }, { checkouts: rawCheckouts, warnings: cw }] = await Promise.all([
    loadProducts(),
    loadOrders(),
    loadCheckouts(),
  ]);
  const ours = new Set(products.map((p) => p.id));
  const orders = raw
    .map((o) => toOrder(o, ours))
    .filter((o): o is DashOrder => Boolean(o))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const checkouts = rawCheckouts
    .map((c) => toCheckout(c, ours))
    .filter((c): c is DashCheckout => Boolean(c))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const rows = productRows(products, admin, orders, raw).sort((a, b) => order(a.handle) - order(b.handle));

  return {
    mode: "live",
    build,
    generatedAt: new Date().toISOString(),
    stats: summarise(orders, checkouts, rows),
    orders,
    checkouts,
    products: rows,
    warnings: [...new Set([...pw, ...ow, ...cw])],
  };
}
