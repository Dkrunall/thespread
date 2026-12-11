"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/** How often an open page checks for a new version, in ms. */
const CHECK_EVERY = 60_000;
/** Back on a tab after this long, its Shopify data is fetched again anyway. */
const STALE_AFTER = 2 * 60_000;

/** True while the customer is in the middle of something a reload would lose. */
function busy() {
  const el = document.activeElement;
  return Boolean(document.querySelector("dialog[open]")) || el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement;
}

/**
 * Keeps open pages current without the customer refreshing:
 * a new deploy reloads the page (when they are not mid-typing or in the basket),
 * and "Update site now" in the dashboard, or coming back to an old tab,
 * fetches fresh product data in place.
 */
export default function LiveUpdates() {
  const router = useRouter();
  // Both are taken from the server's first answer after the page opens, so a page
  // only reloads when a deploy lands while it is open, and never loops.
  const build = useRef<string | null>(null);
  const content = useRef<number | null>(null);
  const newBuild = useRef(false);
  const hiddenAt = useRef<number | null>(null);

  useEffect(() => {
    let stop = false;

    const check = async () => {
      if (stop) return;
      if (newBuild.current) {
        if (!busy()) location.reload();
        return;
      }
      try {
        const res = await fetch("/api/site-version", { cache: "no-store" });
        if (!res.ok) return;
        const v: { build: string; content: number } = await res.json();
        if (build.current === null) build.current = v.build;
        if (v.build !== build.current) {
          newBuild.current = true;
          if (!busy()) location.reload();
          return;
        }
        if (content.current !== null && v.content !== content.current) router.refresh();
        content.current = v.content;
      } catch {
        // Offline or a deploy in progress: try again next time.
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt.current = Date.now();
        return;
      }
      if (hiddenAt.current && Date.now() - hiddenAt.current > STALE_AFTER) router.refresh();
      hiddenAt.current = null;
      check();
    };

    check();
    const timer = setInterval(() => document.visibilityState === "visible" && check(), CHECK_EVERY);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [router]);

  return null;
}
