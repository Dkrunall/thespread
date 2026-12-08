/**
 * Offer settings shown on the site. Shopify does the actual charging:
 * discount codes, delivery rates and subscription plans are set up in Shopify
 * admin and must match the numbers here.
 */

/** Subscribe & Save headline, used until a Shopify plan says otherwise. */
export const SUBSCRIBE_SAVE = 0.15;

/** First-order offer given out by the email popup (a Shopify discount code). */
export const WELCOME = { code: "WELCOME25", off: 0.25 };

/** Delivery promise shown on the site (Shopify shipping rates decide the real charge). */
export const FREE_DELIVERY_FROM = 99;
export const DELIVERY_FEE = 15;
/** Matches the "Standard delivery" rate set on the UAE market in Shopify. */
export const DELIVERY_TIME = "1 to 2 business days";

export const pct = (n: number) => `${Math.round(n * 100)}%`;
export const round = (n: number) => Math.round(n * 100) / 100;
/** "AED 26" or "AED 22.10" */
export const aed = (n: number) => `AED ${Number.isInteger(round(n)) ? round(n) : round(n).toFixed(2)}`;

/** Price of one jar on a subscription plan with this discount. */
export const planPrice = (price: number, off: number) => round(price * (1 - off));
