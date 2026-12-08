/**
 * Writes shopify-products.csv: the spreads currently on sale, in Shopify's
 * product import format, ready for Shopify admin → Products → Import.
 *
 *   node scripts/shopify-import.mjs [draft|active]
 *
 * Products get Vendor "The Daily Spread", which puts them in the store's
 * automated "the-daily-spread" collection. Handles match this site's URLs.
 * Images are fetched by Shopify from this public GitHub repo.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const status = process.argv[2] === "active" ? "active" : "draft";
const IMAGE_BASE = "https://raw.githubusercontent.com/Dkrunall/thespread/main/public";

const src = fs.readFileSync(path.join(root, "src/data/products.ts"), "utf8");
const hidden = new Set([...src.match(/comingLater = new Set\(\[([^\]]*)\]/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]));
const photos = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(root, "src/data/product-photos.ts"), "utf8").match(/= (\{[\s\S]*\});/)[1])));

const products = [...src.matchAll(/\{\s*id: "([^"]+)",\s*name: "([^"]+)",\s*price: (\d+),\s*description: "([^"]+)",[\s\S]*?tags: \[([^\]]*)\]/g)]
  .map(([, id, name, price, description, tags]) => ({ id, name, price, description, tags: [...tags.matchAll(/"([^"]+)"/g)].map((t) => t[1]) }))
  .filter((p) => !hidden.has(p.id));

const columns = [
  "Handle", "Title", "Body (HTML)", "Vendor", "Type", "Tags", "Published", "Status",
  "Option1 Name", "Option1 Value", "Variant Grams", "Variant Inventory Tracker", "Variant Inventory Policy",
  "Variant Fulfillment Service", "Variant Price", "Variant Requires Shipping", "Variant Taxable", "Variant Weight Unit",
  "Image Src", "Image Position", "Image Alt Text", "SEO Title", "SEO Description",
];
const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;

const rows = products.map((p) => {
  const image = photos.has(p.id) ? `${IMAGE_BASE}/photos/${p.id}.webp` : `${IMAGE_BASE}/jars/${p.id}.webp`;
  return {
    Handle: p.id,
    Title: p.name,
    "Body (HTML)": `<p>${p.description}</p><p>200g jar, made in small batches in Dubai from local A2 butter.</p>`,
    Vendor: "The Daily Spread",
    Type: p.tags[0],
    Tags: ["The Daily Spread", ...p.tags].join(", "),
    Published: "TRUE",
    Status: status,
    "Option1 Name": "Title",
    "Option1 Value": "Default Title",
    "Variant Grams": 200,
    "Variant Inventory Tracker": "",
    "Variant Inventory Policy": "deny",
    "Variant Fulfillment Service": "manual",
    "Variant Price": Number(p.price).toFixed(2),
    "Variant Requires Shipping": "TRUE",
    "Variant Taxable": "TRUE",
    "Variant Weight Unit": "g",
    "Image Src": image,
    "Image Position": 1,
    "Image Alt Text": `${p.name} jar`,
    "SEO Title": `${p.name} | The Daily Spread`,
    "SEO Description": `${p.description} A 200g jar, made in small batches in Dubai.`,
  };
});

const out = path.join(root, "shopify-products.csv");
fs.writeFileSync(out, [columns.map(csv).join(","), ...rows.map((r) => columns.map((c) => csv(r[c])).join(","))].join("\n") + "\n");
console.log(`${rows.length} products (${status}) -> ${path.relative(root, out)}`);
for (const r of rows) console.log(`  ${r.Handle.padEnd(20)} ${r.Title.padEnd(22)} AED ${r["Variant Price"].padStart(6)}  ${r.Type.padEnd(18)} ${r["Image Src"].includes("/photos/") ? "photo" : "illustration"}`);
