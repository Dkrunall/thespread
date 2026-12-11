"use client";

import { createContext, useCallback, useContext, useEffect, useState, useTransition } from "react";
import { addToCart as addAction, applyCode as applyAction, loadCart, pendingCode, removeCodes, setDeliveryPin, updateLineQuantity } from "@/app/actions/cart";
import { useCatalog } from "@/context/CatalogContext";
import type { Cart, CartLine } from "@/lib/shopify";
import type { Product } from "@/data/products";

export type { Product };

/** A basket line from Shopify, with the site's product details for display. */
export type CartItem = CartLine & { product: Product };

type CartContextType = {
  /** False until the Shopify token is set; buying is then switched off. */
  enabled: boolean;
  cart: CartItem[];
  /** Raw Shopify cart (totals, codes, checkout link). */
  shopifyCart: Cart | null;
  addToCart: (product: Product, quantity?: number, planId?: string) => Promise<boolean>;
  removeFromCart: (lineId: string) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  /** Resolves true if Shopify accepts the code for this basket, null if it waits for the first jar. */
  applyCode: (code: string) => Promise<boolean | null>;
  removeCode: () => void;
  /** Saves (or with null, clears) the delivery map pin. Resolves false if Shopify refused it. */
  savePin: (pin: { lat: number; lng: number } | null) => Promise<boolean>;
  /** A code saved for when the first jar goes in. */
  waitingCode: string | null;
  /** The last thing added, shown as a short note; the basket stays closed so shopping can go on. */
  justAdded: { name: string; quantity: number; at: number } | null;
  clearJustAdded: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  cartCount: number;
  pending: boolean;
  error: string | null;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { getProduct, ordering } = useCatalog();
  const [shopifyCart, setShopifyCart] = useState<Cart | null>(null);
  const [waitingCode, setWaitingCode] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [justAdded, setJustAdded] = useState<CartContextType["justAdded"]>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!ordering) return;
    loadCart()
      .then(setShopifyCart)
      .catch(() => setShopifyCart(null));
    pendingCode()
      .then(setWaitingCode)
      .catch(() => {});
  }, [ordering]);

  const cart: CartItem[] = (shopifyCart?.lines ?? []).map((line) => ({
    ...line,
    product: getProduct(line.handle) ?? {
      id: line.handle,
      name: line.title,
      price: line.unitPrice,
      description: "",
      category: "specialty",
      color: "#BDD39E",
      tags: [],
      imageBg: "bg-lime",
      image: line.image ?? undefined,
    },
  }));

  const addToCart = useCallback(
    async (product: Product, quantity = 1, planId?: string) => {
      setError(null);
      // Not connected for ordering yet: the drawer explains that ordering opens soon.
      if (!ordering || !product.variantId) {
        setIsCartOpen(true);
        return false;
      }
      try {
        setShopifyCart(await addAction(product.variantId, quantity, planId));
        setWaitingCode(null);
        setJustAdded({ name: product.name, quantity, at: Date.now() });
        return true;
      } catch {
        setError("Sorry, we couldn't add that to your basket. Please try again.");
        setIsCartOpen(true);
        return false;
      }
    },
    [ordering],
  );

  const clearJustAdded = useCallback(() => setJustAdded(null), []);
  const openCart = useCallback((open: boolean) => {
    if (open) setJustAdded(null);
    setIsCartOpen(open);
  }, []);

  const updateQuantity = useCallback((lineId: string, quantity: number) => {
    setError(null);
    startTransition(async () => {
      try {
        setShopifyCart(await updateLineQuantity(lineId, Math.max(0, quantity)));
      } catch {
        setError("Sorry, we couldn't update your basket. Please try again.");
      }
    });
  }, []);

  const removeFromCart = useCallback((lineId: string) => updateQuantity(lineId, 0), [updateQuantity]);

  const applyCode = useCallback(async (code: string) => {
    setError(null);
    try {
      const { cart, applicable } = await applyAction(code);
      if (cart) setShopifyCart(cart);
      else if (applicable === null) setWaitingCode(code.trim().toUpperCase());
      return applicable;
    } catch {
      setError("Sorry, we couldn't apply that code. Please try again.");
      return false;
    }
  }, []);

  const removeCode = useCallback(() => {
    startTransition(async () => {
      setWaitingCode(null);
      const cart = await removeCodes();
      if (cart) setShopifyCart(cart);
    });
  }, []);

  const savePin = useCallback(async (pin: { lat: number; lng: number } | null) => {
    try {
      const cart = await setDeliveryPin(pin);
      if (cart) setShopifyCart(cart);
      return Boolean(cart);
    } catch {
      return false;
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        enabled: ordering,
        cart,
        shopifyCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        applyCode,
        removeCode,
        savePin,
        waitingCode,
        justAdded,
        clearJustAdded,
        isCartOpen,
        setIsCartOpen: openCart,
        cartCount: shopifyCart?.totalQuantity ?? 0,
        pending,
        error,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) throw new Error("useCart must be used within a CartProvider");
  return context;
}
