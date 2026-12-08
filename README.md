# The Daily Spread

Next.js storefront for The Daily Spread. **Products, basket and checkout come from Shopify** through the Storefront API (headless). Customers browse here, then pay on Shopify's checkout.

The Shopify store is shared with Dough & Co. This site only shows products in the **`the-daily-spread`** collection (an automated collection for *Vendor is The Daily Spread*).

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the token
npm run dev
```

Open http://localhost:3000.

| Settings in `.env.local` | Result |
|---|---|
| None | Local product list from `src/data/products.ts`; ordering off |
| `SHOPIFY_STORE_DOMAIN` only | Products from Shopify; ordering off ("Ordering opens soon") |
| Domain and `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Products, basket and checkout through Shopify |

The token is the Storefront API **public access token** (Shopify admin → Headless → My Store Headless → Storefront API). Set the same variables on the hosting before building.

## What lives where

| Where | What |
|---|---|
| Shopify | What is on sale, names, prices, descriptions, availability, discount codes, delivery rates, subscription plans, orders |
| `src/data/products.ts` | The site's look for each spread (colour, collection, pairings, illustrations), matched by Shopify handle |
| `public/photos`, `public/jars`, `public/art` | Site photography and illustrations (`scripts/import-photos.mjs`, `scripts/build-art.mjs`) |
| `src/lib/shopify.ts` | Storefront API client |
| `src/lib/catalog.ts` | Merges Shopify products with the site's look |
| `src/app/actions/cart.ts` | Basket server actions; the cart id is kept in an httpOnly cookie |
| `src/data/offers.ts` | Offer numbers shown on the site; they must match what is set up in Shopify |

A spread added to the `the-daily-spread` collection appears on the site within about a minute, with its Shopify photo if the site has no artwork for it.

### Offers that need Shopify set-up

- **WELCOME25** (popup): a Shopify discount code, 25% off the-daily-spread collection.
- **Free delivery over AED 99**: Shopify shipping rates for these products.
- **Subscribe & Save**: subscription plans (e.g. the Shopify Subscriptions app). The subscription options and the Subscribe & Save section only appear once a spread has a plan.

`scripts/shopify-import.mjs` writes `shopify-products.csv` for Shopify's product import.
