"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/** How often an open page checks for a new version, in ms. */
const CHECK_EVERY = 60_000;
/** Back on a tab after this long, its Shopify data is fetched again anyway. */
const STALE_AFTER = 2 * 60_000;

const BUILD = process.env.DASHBOARD_BUILD ?? "dev";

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
        if (v.build !== BUILD && BUILD !== "dev") {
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
