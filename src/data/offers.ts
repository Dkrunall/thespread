/**
 * Every price rule on the site lives here, so changing an offer is a one-line edit.
 */

/** Subscribe & Save: discount on every delivery, and how often a subscription can repeat. */
export const SUBSCRIBE_SAVE = 0.15;
export const SUBSCRIBE_EVERY = [2, 4] as const;
export type Every = (typeof SUBSCRIBE_EVERY)[number];

/** First-order offer given out by the email popup. Does not stack with Subscribe & Save. */
export const WELCOME = { code: "WELCOME25", off: 0.25 };

/** Delivery: free from this amount (after discounts), otherwise the flat fee. */
export const FREE_DELIVERY_FROM = 99;
export const DELIVERY_FEE = 15;
export const SAME_DAY_EXTRA = 15;

export const pct = (n: number) => `${Math.round(n * 100)}%`;
export const round = (n: number) => Math.round(n * 100) / 100;
/** "AED 26" or "AED 22.10" */
export const aed = (n: number) => `AED ${Number.isInteger(round(n)) ? round(n) : round(n).toFixed(2)}`;

export const subscriptionPrice = (price: number) => round(price * (1 - SUBSCRIBE_SAVE));

interface Line {
  product: { price: number };
  quantity: number;
  every?: Every;
}

export function summarize(lines: Line[], code: string | null, sameDay = false) {
  let full = 0;
  let subscriptionSaving = 0;
  let codeEligible = 0;
  for (const l of lines) {
    full += l.product.price * l.quantity;
    if (l.every) subscriptionSaving += (l.product.price - subscriptionPrice(l.product.price)) * l.quantity;
    else codeEligible += l.product.price * l.quantity;
  }
  const codeValid = code?.toUpperCase() === WELCOME.code;
  const codeSaving = codeValid ? round(codeEligible * WELCOME.off) : 0;
  const goods = round(full - subscriptionSaving - codeSaving);
  const freeDelivery = goods >= FREE_DELIVERY_FROM;
  const delivery = lines.length === 0 ? 0 : (freeDelivery ? 0 : DELIVERY_FEE) + (sameDay ? SAME_DAY_EXTRA : 0);
  return {
    full: round(full),
    subscriptionSaving: round(subscriptionSaving),
    codeValid,
    codeSaving,
    goods,
    delivery,
    total: round(goods + delivery),
    /** How much more to spend for free delivery; 0 once reached. */
    toFreeDelivery: freeDelivery ? 0 : round(FREE_DELIVERY_FROM - goods),
  };
}
