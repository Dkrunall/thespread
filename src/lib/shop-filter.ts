"use client";

import { useSyncExternalStore } from "react";
import { shopHref } from "./shop-href";

export { shopHref };

/**
 * The shop's filters live in the address (?c=sticks&p=toast), so they survive the
 * Back button, can be linked to from the menu and product pages, and can be shared.
 */
export type ShopFilter = { collection: string; pairing: string };

const EVENT = "shopfilterchange";
const DEFAULT: ShopFilter = { collection: "all", pairing: "anything" };

function read(): string {
  return typeof window === "undefined" ? "" : window.location.search;
}

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

const parse = (search: string): ShopFilter => {
  const q = new URLSearchParams(search);
  return { collection: q.get("c") || DEFAULT.collection, pairing: q.get("p") || DEFAULT.pairing };
};

/** Current shop filters. The server always renders the full menu; the browser applies the address. */
export function useShopFilter(): ShopFilter {
  const search = useSyncExternalStore(subscribe, read, () => "");
  return parse(search);
}

/** Changes the filters on the homepage without reloading. */
export function setShopFilter(next: Partial<ShopFilter>, scroll = false) {
  const now = parse(window.location.search);
  const f = { ...now, ...next };
  const url = shopHref(f.collection, f.pairing).replace("#shop", "");
  window.history.replaceState(window.history.state, "", url + (scroll ? "#shop" : window.location.hash));
  window.dispatchEvent(new Event(EVENT));
  if (scroll) document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
}
