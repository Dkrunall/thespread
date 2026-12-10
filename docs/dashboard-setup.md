# Staff dashboard setup

The dashboard lives at **https://thedailyspread.ae/dashboard**. It shows The Daily Spread's
orders, abandoned checkouts, sales and products, read live from Shopify every 15 seconds.
It can only read; nothing in Shopify can be changed from it.

It needs three settings in Hostinger (hPanel → the website → Node.js / Environment variables),
then a redeploy so the site picks them up.

## 1. The staff password

| Name | Value |
|---|---|
| `DASHBOARD_PASSWORD` | A strong password, at least 12 characters. Share it only with staff. |

Changing it signs everyone out. Until it is set, /dashboard only says it isn't switched on.

## 2. Read-only access to Shopify

Shopify no longer lets you create apps in the store admin (since 1 January 2026), so the app
is made in Shopify's **Dev Dashboard** instead:

1. Go to https://dev.shopify.com/dashboard and sign in with the Shopify account that owns the
   Peninsula Hospitality store (the app and the store must be in the same organization).
2. **Create app** → "Start from Dev Dashboard" → name it `Daily Spread Dashboard`.
3. In the app's version settings, under **Access scopes**, choose only:
   `read_orders`, `read_products`, `read_customers`, `read_inventory`.
   Release the version.
4. **Protected customer data**: in the app's settings, open the protected customer data
   access request and tick **name, email, phone and address**, giving "showing our own
   orders to our staff" as the reason. Without this, orders still show but customer names,
   phones and addresses come back hidden.
5. **Install** the app on the `peninsulahospitality` store.
6. In the app's **Settings**, copy the **Client ID** and **Client secret** and add them in
   Hostinger yourself:

| Name | Value |
|---|---|
| `SHOPIFY_ADMIN_CLIENT_ID` | the Client ID |
| `SHOPIFY_ADMIN_CLIENT_SECRET` | the Client secret |

Keep the secret out of chats and email. If it ever leaks, rotate it in the Dev Dashboard and
update Hostinger.

## 3. Check it

Open https://thedailyspread.ae/dashboard, sign in, and check the Orders tab shows recent
orders. If Shopify is hiding anything, the page lists it under "Shopify is hiding some details".

## Good to know

- Only the last 60 days of orders are available to apps by default; the dashboard looks at
  the last 30 days.
- An order counts as The Daily Spread's when it has at least one product from the
  `the-daily-spread` collection. Sales figures count only those items, paid and not cancelled,
  in Dubai time. Orders that also contain Dough & Co items are marked.
- Abandoned checkouts are people who got to checkout and gave an email or phone. Baskets that
  never reached checkout aren't recorded by Shopify.
- New-order sound and desktop alerts are switched on per computer with the bell and speaker
  buttons at the top.
