"use server";

import { cookies } from "next/headers";
import {
  addCartLines,
  canOrder,
  createCart,
  getCart,
  PIN_COORDS,
  PIN_LINK,
  setCartAttributes,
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

/** Rough box around Dubai (Hatta included), since we only deliver in Dubai. */
const inDubai = (lat: number, lng: number) =>
  (lat > 24.6 && lat < 25.4 && lng > 54.85 && lng < 55.7) || (lat > 24.7 && lat < 24.9 && lng > 56 && lng < 56.25);

/** Saves the delivery map pin on the Shopify cart, so it arrives with the order. Null clears it. */
export async function setDeliveryPin(pin: { lat: number; lng: number } | null): Promise<Cart | null> {
  const id = await cartId();
  if (!id || !canOrder) return null;
  if (!pin) return setCartAttributes(id, []);
  const { lat, lng } = pin;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !inDubai(lat, lng)) throw new Error("Please pin a spot in Dubai");
  const coords = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  return setCartAttributes(id, [
    { key: PIN_LINK, value: `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}` },
    { key: PIN_COORDS, value: coords },
  ]);
}
