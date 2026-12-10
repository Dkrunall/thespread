import "server-only";
import { products as localProducts } from "@/data/products";
import { summarise } from "./data";
import type { DashboardData, DashCheckout, DashOrder, DashProduct } from "./types";

/**
 * Made-up data so the dashboard can be tried on a developer's computer before the
 * Shopify admin app exists. Never used on the live site. A new sample order
 * "arrives" every two minutes so live updates can be seen working.
 */

const people = ["Aisha K.", "Omar R.", "Priya S.", "James T.", "Fatima A.", "Leo M.", "Sara H.", "Daniel P."];
const areas = ["Jumeirah 1, Dubai", "Dubai Marina, Dubai", "Al Barsha, Dubai", "Business Bay, Dubai", "JLT, Dubai", "Arabian Ranches, Dubai"];
const MINUTE = 60_000;

/** Small fixed random number generator, so the sample looks the same on every refresh. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function sampleDashboard(): Omit<DashboardData, "build"> {
  const now = Date.now();
  const items = localProducts;
  const orders: DashOrder[] = [];
  const latest = Math.floor(now / (2 * MINUTE)); // one new order every 2 minutes
  for (let k = 0; k < 60; k++) {
    const slot = latest - k * k * 3; // dense today, sparser further back
    const rnd = random(slot);
    const created = slot * 2 * MINUTE;
    if (now - created > 30 * 24 * 60 * MINUTE) break;
    const lines = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => {
      const p = items[Math.floor(rnd() * items.length)];
      const quantity = 1 + Math.floor(rnd() * 2);
      return { title: p.name, quantity, total: p.price * quantity, ours: true };
    });
    const total = lines.reduce((s, l) => s + l.total, 0);
    const who = people[Math.floor(rnd() * people.length)];
    const payment = rnd() < 0.08 ? "PENDING" : "PAID";
    orders.push({
      id: `sample-order-${slot}`,
      name: `#S${1000 + (slot % 9000)}`,
      createdAt: new Date(created).toISOString(),
      cancelled: false,
      payment,
      fulfilment: k < 3 ? "UNFULFILLED" : "FULFILLED",
      customer: who,
      email: `${who.split(" ")[0].toLowerCase()}@example.com`,
      phone: "+971 50 000 0000",
      address: areas[Math.floor(rnd() * areas.length)],
      pin: rnd() < 0.6 ? "https://www.google.com/maps?q=25.1972,55.2744" : null,
      note: rnd() < 0.15 ? "Please call on arrival" : null,
      lines,
      ourTotal: total,
      orderTotal: total + (total >= 99 ? 0 : 15),
      mixed: false,
      counts: payment === "PAID",
      adminLink: "#",
    });
  }

  const checkouts: DashCheckout[] = Array.from({ length: 6 }, (_, i) => {
    const rnd = random(latest + 500 + i);
    const p = items[Math.floor(rnd() * items.length)];
    const who = people[(i + 3) % people.length];
    const created = now - (i * 7 + 1) * 60 * MINUTE;
    return {
      id: `sample-checkout-${i}`,
      name: `#C${200 + i}`,
      createdAt: new Date(created).toISOString(),
      updatedAt: new Date(created).toISOString(),
      recovered: i === 2,
      customer: who,
      email: `${who.split(" ")[0].toLowerCase()}@example.com`,
      phone: i % 2 ? "+971 55 000 0000" : null,
      lines: [{ title: p.name, quantity: 1 + (i % 2), total: p.price * (1 + (i % 2)), ours: true }],
      total: p.price * (1 + (i % 2)),
      adminLink: "#",
    };
  });

  const products: DashProduct[] = items.map((p, i) => {
    const sold = orders.filter((o) => o.counts).flatMap((o) => o.lines).filter((l) => l.title === p.name);
    const stick = p.format === "stick";
    return {
      id: `sample-${p.id}`,
      handle: p.id,
      title: p.name,
      kind: stick ? "Butter stick" : "Jar",
      price: p.price,
      grams: stick ? null : 200,
      available: true,
      status: "ACTIVE",
      inventory: i === 1 ? 4 : 20 + i * 3,
      tracked: true,
      sold30: sold.reduce((s, l) => s + l.quantity, 0),
      revenue30: sold.reduce((s, l) => s + l.total, 0),
      issues: [...(stick ? ["No weight set in Shopify"] : []), ...(i === 1 ? ["Low stock: 4 left"] : [])],
      adminLink: "#",
      siteLink: `/spreads/${p.id}`,
    };
  });

  return {
    mode: "sample",
    generatedAt: new Date(now).toISOString(),
    stats: summarise(orders, checkouts, products, now),
    orders,
    checkouts,
    products,
    warnings: [],
  };
}
