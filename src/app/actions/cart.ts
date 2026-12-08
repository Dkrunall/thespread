"use server";

import { cookies } from "next/headers";
import {
  addCartLines,
  canOrder,
  createCart,
  getCart,
  setBuyerContact,
  setCartNote,
  setDeliveryAddress,
  setCartCountry,
  setDiscountCodes,
  shopCountry,
  updateCartLines,
  type Cart,
} from "@/lib/shopify";

// The Shopify cart id lives in an httpOnly cookie; the cart itself lives in Shopify.
const CART_COOKIE = "tds_cart";
// A code claimed before there is a cart (e.g. from the welcome popup) waits here.
const CODE_COOKIE = "tds_code";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
};

async function cartId() {
  return (await cookies()).get(CART_COOKIE)?.value;
}

function check(quantity: number, min: number) {
  if (!Number.isInteger(quantity) || quantity < min || quantity > 99) throw new Error("Invalid quantity");
}

const cleanCode = (code: string) => code.trim().toUpperCase().slice(0, 64);

export async function loadCart(): Promise<Cart | null> {
  if (!canOrder) return null;
  const id = await cartId();
  return id ? getCart(id) : null;
}

export async function addToCart(variantId: string, quantity: number, sellingPlanId?: string): Promise<Cart> {
  if (!canOrder) throw new Error("Ordering is not connected yet");
  if (!variantId.startsWith("gid://shopify/ProductVariant/")) throw new Error("Invalid product");
  if (sellingPlanId && !sellingPlanId.startsWith("gid://shopify/SellingPlan/")) throw new Error("Invalid plan");
  check(quantity, 1);

  const line = { merchandiseId: variantId, quantity, ...(sellingPlanId ? { sellingPlanId } : {}) };
  const jar = await cookies();
  const id = jar.get(CART_COOKIE)?.value;
  // Carts expire in Shopify; start a fresh one if the stored id is gone.
  const existing = id ? await getCart(id) : null;
  if (id && existing) {
    if (existing.country !== shopCountry) await setCartCountry(id);
    return addCartLines(id, [line]);
  }

  const pending = jar.get(CODE_COOKIE)?.value;
  const cart = await createCart([line], pending ? [pending] : []);
  jar.set(CART_COOKIE, cart.id, cookieOptions);
  if (pending) jar.delete(CODE_COOKIE);
  return cart;
}

/** Quantity 0 removes the line. */
export async function updateLineQuantity(lineId: string, quantity: number): Promise<Cart | null> {
  check(quantity, 0);
  const id = await cartId();
  return id ? updateCartLines(id, [{ id: lineId, quantity }]) : null;
}

/**
 * Applies a discount code. Shopify decides whether it is valid; with no cart yet
 * the code is kept and applied when the first jar goes in.
 */
export async function applyCode(code: string): Promise<{ cart: Cart | null; applicable: boolean | null }> {
  const clean = cleanCode(code);
  if (!clean) return { cart: null, applicable: false };
  const jar = await cookies();
  const id = jar.get(CART_COOKIE)?.value;
  const existing = id && canOrder ? await getCart(id) : null;
  if (!id || !existing) {
    jar.set(CODE_COOKIE, clean, cookieOptions);
    return { cart: null, applicable: null };
  }
  const cart = await setDiscountCodes(id, [clean]);
  const applied = cart.codes.find((c) => c.code.toUpperCase() === clean);
  return { cart, applicable: applied?.applicable ?? false };
}

export async function removeCodes(): Promise<Cart | null> {
  const jar = await cookies();
  jar.delete(CODE_COOKIE);
  const id = jar.get(CART_COOKIE)?.value;
  return id && canOrder ? setDiscountCodes(id, []) : null;
}

/** A code waiting for the first jar, if any. */
export async function pendingCode(): Promise<string | null> {
  return (await cookies()).get(CODE_COOKIE)?.value ?? null;
}

/* ── Checkout hand-off ───────────────────────────────────── */

export type CheckoutDetails = {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
  emirate: string;
  note: string;
};

/** Emirates as Shopify knows them (province codes for the UAE). */
const EMIRATES: Record<string, string> = {
  "Abu Dhabi": "AZ",
  Ajman: "AJ",
  Dubai: "DU",
  Fujairah: "FU",
  "Ras al-Khaimah": "RK",
  Sharjah: "SH",
  "Umm al-Quwain": "UQ",
};

/** UAE numbers to E.164: 050 123 4567, 50 123 4567, 971501234567 → +971501234567. */
function toE164(raw: string) {
  const digits = raw.replace(/[^\d+]/g, "");
  if (/^\+971\d{8,9}$/.test(digits)) return digits;
  if (/^971\d{8,9}$/.test(digits)) return `+${digits}`;
  if (/^0\d{8,9}$/.test(digits)) return `+971${digits.slice(1)}`;
  if (/^\d{8,9}$/.test(digits)) return `+971${digits}`;
  return null;
}

const clip = (s: unknown, n: number) => String(s ?? "").trim().slice(0, n);

/**
 * Saves the shopper's details on the Shopify cart so Shopify's checkout opens
 * with them filled in, and returns where to send the shopper to pay.
 */
export async function prepareCheckout(input: CheckoutDetails): Promise<{ url: string } | { error: string }> {
  if (!canOrder) return { error: "Ordering opens soon." };
  const id = await cartId();
  const cart = id ? await getCart(id) : null;
  if (!id || !cart || cart.totalQuantity === 0) return { error: "Your basket is empty." };

  const email = clip(input.email, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Please enter a valid email address." };
  const provinceCode = EMIRATES[clip(input.emirate, 40)];
  if (!provinceCode) return { error: "Please choose an emirate." };
  const address = {
    firstName: clip(input.firstName, 80),
    lastName: clip(input.lastName, 80),
    address1: clip(input.address1, 200),
    address2: clip(input.address2, 200) || undefined,
    city: clip(input.city, 80),
    provinceCode,
  };
  if (!address.firstName || !address.lastName || !address.address1 || !address.city) return { error: "Please complete your delivery address." };
  const phone = input.phone.trim() ? toE164(input.phone) : null;
  if (input.phone.trim() && !phone) return { error: "Please enter a UAE phone number, e.g. 050 123 4567." };

  try {
    await setBuyerContact(id, { email, ...(phone ? { phone } : {}) });
    await setDeliveryAddress(id, { ...address, ...(phone ? { phone } : {}) });
    const note = clip(input.note, 500);
    const updated = note ? await setCartNote(id, note) : await getCart(id);
    return { url: (updated ?? cart).checkoutUrl };
  } catch (e) {
    console.error("Could not prepare checkout", e);
    return { error: "Sorry, we couldn't reach checkout. Please try again." };
  }
}
