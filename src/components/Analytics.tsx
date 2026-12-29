"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

/** Google Tag Manager, then the container behind our Google Analytics tag (G-6H8VJMTS1N). */
const CONTAINERS = ["GTM-T5WSCHGG", "GTM-KC8NPT5Q"];

/**
 * Loads Google's tags on the live shop only. The staff dashboard is left out
 * because it shows customer names, phones and addresses.
 */
export default function Analytics() {
  const path = usePathname();
  if (process.env.NODE_ENV !== "production" || path.startsWith("/dashboard")) return null;
  return (
    <>
      <Script id="gtm-start">
        {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});`}
      </Script>
      {CONTAINERS.map((id) => (
        <Script key={id} id={id} src={`https://www.googletagmanager.com/gtm.js?id=${id}`} />
      ))}
    </>
  );
}
