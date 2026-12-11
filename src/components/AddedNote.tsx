"use client";

import { useEffect } from "react";
import { Check, X } from "lucide-react";
import { useCart } from "@/context/CartContext";

/** How long the "added" note stays, in ms. */
const SHOW_FOR = 4000;

/**
 * A short note after something goes in the basket. The basket itself stays
 * closed so customers can keep shopping, and open it when they are ready.
 */
export default function AddedNote() {
  const { justAdded, clearJustAdded, setIsCartOpen, cartCount } = useCart();

  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(clearJustAdded, SHOW_FOR);
    return () => clearTimeout(t);
  }, [justAdded, clearJustAdded]);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      {justAdded && (
        <div
          key={justAdded.at}
          className="pointer-events-auto flex max-w-md items-center gap-3 rounded-full bg-green py-2 pl-4 pr-2 text-card shadow-paper animate-[added-in_200ms_ease-out]"
        >
          <Check className="size-5 shrink-0" strokeWidth={3} aria-hidden />
          <span className="min-w-0 truncate">
            {justAdded.quantity > 1 ? `${justAdded.quantity} × ` : ""}
            {justAdded.name} added
          </span>
          <button
            type="button"
            className="typed shrink-0 rounded-full bg-card px-4 py-1.5 text-sm text-green hover:bg-butter"
            onClick={() => setIsCartOpen(true)}
          >
            View basket ({cartCount})
          </button>
          <button type="button" className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-green-deep" aria-label="Close" onClick={clearJustAdded}>
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
