"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { getProduct, products, type Product } from "@/data/products";
import { subscriptionPrice, summarize, type Every } from "@/data/offers";

export { products };
export type { Product };

export interface CartItem {
  product: Product;
  quantity: number;
  /** Set when the jar is on Subscribe & Save: repeat every N weeks. */
  every?: Every;
}

/** A spread bought once and the same spread on a subscription are separate lines. */
export const itemKey = (item: { product: { id: string }; every?: Every }) => (item.every ? `${item.product.id}:every${item.every}` : item.product.id);
export const unitPrice = (item: CartItem) => (item.every ? subscriptionPrice(item.product.price) : item.product.price);

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, every?: Every) => void;
  removeFromCart: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  cartCount: number;
  /** Goods total after Subscribe & Save and any promo code, before delivery. */
  cartTotal: number;
  code: string | null;
  setCode: (code: string | null) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_KEY = "thedailyspread_cart";
const CODE_KEY = "thedailyspread_code";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [code, setCode] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Load the saved basket. Product details are refreshed from the catalogue,
  // so renamed or re-priced spreads show their current name and price, and
  // flavours taken off sale drop out.
  useEffect(() => {
    try {
      const saved: CartItem[] = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
      setCart(
        saved
          .map((i) => ({ ...i, product: getProduct(i.product?.id)! }))
          .filter((i) => i.product && i.quantity > 0)
      );
      setCode(localStorage.getItem(CODE_KEY));
    } catch (e) {
      console.error("Failed to read the saved basket", e);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
      if (code) localStorage.setItem(CODE_KEY, code);
      else localStorage.removeItem(CODE_KEY);
    } catch {
      // Storage can be unavailable (private mode); the basket still works for this visit.
    }
  }, [cart, code, mounted]);

  const addToCart = (product: Product, quantity = 1, every?: Every) => {
    const key = itemKey({ product, every });
    setCart((prev) =>
      prev.some((i) => itemKey(i) === key)
        ? prev.map((i) => (itemKey(i) === key ? { ...i, quantity: i.quantity + quantity } : i))
        : [...prev, { product, quantity, ...(every ? { every } : {}) }]
    );
    setIsCartOpen(true);
  };

  const removeFromCart = (key: string) => setCart((prev) => prev.filter((i) => itemKey(i) !== key));

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) return removeFromCart(key);
    setCart((prev) => prev.map((i) => (itemKey(i) === key ? { ...i, quantity } : i)));
  };

  const clearCart = () => {
    setCart([]);
    setCode(null);
  };

  const cartCount = cart.reduce((n, i) => n + i.quantity, 0);
  const cartTotal = summarize(cart, code).goods;

  return (
    <CartContext.Provider
      value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, isCartOpen, setIsCartOpen, cartCount, cartTotal, code, setCode }}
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
