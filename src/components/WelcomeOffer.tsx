"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import Cutout from "./Cutout";
import { useCart } from "@/context/CartContext";
import { pct, WELCOME } from "@/data/offers";

const SEEN_KEY = "thedailyspread_welcome";
// Waits a while so it never covers the page on first load (Google penalises pop-ups that do).
const DELAY_MS = 20_000;

/**
 * First-order offer: shown once per browser, a few seconds into the first visit.
 * The code is a Shopify discount (WELCOME25); it is added to the Shopify basket,
 * or kept until the first jar goes in.
 *
 * NOTE: the email address is not saved anywhere yet. Connect a mailing-list
 * service in `handleSubmit` before relying on this to collect sign-ups.
 */
export default function WelcomeOffer() {
  const { applyCode } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState("");
  const [claimed, setClaimed] = useState(false);

  useEffect(() => {
    let seen = true;
    try {
      seen = localStorage.getItem(SEEN_KEY) !== null;
    } catch {
      // No storage: don't nag on every page load.
    }
    if (seen) return;

    const timer = window.setTimeout(() => {
      // Never stack on top of the menu, basket or quiz.
      if (document.querySelector("dialog[open]") || dialog.current?.open) return;
      dialog.current?.showModal();
      try {
        localStorage.setItem(SEEN_KEY, "shown");
      } catch {}
    }, DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const close = () => dialog.current?.close();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: send `email` to the mailing list here.
    applyCode(WELCOME.code);
    setClaimed(true);
    try {
      localStorage.setItem(SEEN_KEY, "claimed");
    } catch {}
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="welcome-title"
      className="m-auto w-[min(560px,calc(100vw-2rem))] overflow-visible rounded-sm bg-card p-0 shadow-lift"
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <Cutout name="art/toast" className="pointer-events-none absolute -top-12 -left-8 w-28 md:w-36 h-auto -rotate-12" sizes="144px" />
      <Cutout name="art/flower" className="pointer-events-none absolute -right-6 -bottom-8 w-24 md:w-28 h-auto rotate-12" sizes="112px" />

      <div className="relative px-7 pt-14 pb-10 text-center md:px-12">
        <button type="button" className="round-btn absolute top-4 right-4" onClick={close} aria-label="Close">
          <X className="size-5" />
        </button>

        {!claimed ? (
          <>
            <p className="typed text-pink-deep">First time here?</p>
            <h2 id="welcome-title" className="display text-green mt-3 text-5xl md:text-6xl">
              {pct(WELCOME.off)} off your first order
            </h2>
            <p className="mx-auto mt-4 max-w-[34ch] text-xl leading-snug">
              Leave your email for the code, plus first dibs on new flavours.
            </p>
            <form onSubmit={handleSubmit} className="mt-7 grid gap-3">
              <label htmlFor="welcome-email" className="sr-only">
                Email
              </label>
              <input
                id="welcome-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="field text-center"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" className="btn">
                Get my {pct(WELCOME.off)} off
              </button>
            </form>
            <button type="button" onClick={close} className="hand mt-5 text-3xl text-ink/80 underline decoration-pink underline-offset-4 hover:text-pink-deep">
              No thanks, I’ll pay full price
            </button>
          </>
        ) : (
          <>
            <h2 id="welcome-title" className="display text-green text-5xl md:text-6xl">
              Here’s your code
            </h2>
            <p className="typed mx-auto mt-6 w-fit border-2 border-dashed border-green bg-white px-6 py-3 text-3xl tracking-widest">{WELCOME.code}</p>
            <p className="mx-auto mt-5 max-w-[32ch] text-xl leading-snug">
              We’ve added it to your basket: {pct(WELCOME.off)} off your first order.
            </p>
            <a href="#shop" onClick={close} className="btn mt-7 w-full">
              Shop the spreads
            </a>
          </>
        )}
      </div>
    </dialog>
  );
}
