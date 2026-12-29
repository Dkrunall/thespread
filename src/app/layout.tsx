import type { Metadata, Viewport } from "next";
import { Courier_Prime, Fraunces, Reenie_Beanie } from "next/font/google";
import Analytics from "@/components/Analytics";
import { CartProvider } from "@/context/CartContext";
import { CatalogProvider } from "@/context/CatalogContext";
import { getCatalog } from "@/lib/catalog";
import { canOrder } from "@/lib/shopify";
import { CONTACT_EMAIL, home, INSTAGRAM_URL, jsonLd, SITE_URL } from "@/data/seo";
import "./globals.css";

const serif = Fraunces({
  subsets: ["latin"],
  variable: "--ff-serif",
  display: "swap",
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK", "opsz"],
});

const type = Courier_Prime({
  subsets: ["latin"],
  variable: "--ff-type",
  display: "swap",
  weight: ["400", "700"],
});

const hand = Reenie_Beanie({
  subsets: ["latin"],
  variable: "--ff-hand",
  display: "swap",
  weight: "400",
});

/** The live address, used to build full links in link previews. */
const siteUrl = SITE_URL;

export const viewport: Viewport = { themeColor: "#f8efcf" };

// Defaults for every page; the homepage uses them as they are. Other pages set their own.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "The Daily Spread",
  title: home.title,
  description: home.description,
  authors: [{ name: "The Daily Spread" }],
  openGraph: {
    title: home.title,
    description: home.description,
    siteName: "The Daily Spread",
    type: "website",
    locale: "en_AE",
  },
  twitter: {
    card: "summary_large_image",
    title: home.title,
    description: home.description,
  },
};

/** Who we are, on every page (schema.org Organization + WebSite). */
const orgSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "The Daily Spread",
      url: `${siteUrl}/`,
      logo: `${siteUrl}/thesp.webp`,
      email: CONTACT_EMAIL,
      description: "Dubai-made flavoured butters and sweet spreads, blended in small batches from local A2 butter.",
      areaServed: { "@type": "City", name: "Dubai" },
      sameAs: [INSTAGRAM_URL],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "The Daily Spread",
      url: `${siteUrl}/`,
      publisher: { "@id": `${siteUrl}/#organization` },
    },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const products = await getCatalog();
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${serif.variable} ${type.variable} ${hand.variable} h-full scroll-smooth`}
    >
      <body className="min-h-full flex flex-col selection:bg-pink selection:text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(orgSchema) }} />
        <CatalogProvider products={products} ordering={canOrder}>
        <Analytics />
          <CartProvider>{children}</CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
