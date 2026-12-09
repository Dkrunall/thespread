import type { Metadata, Viewport } from "next";
import { Courier_Prime, Fraunces, Reenie_Beanie } from "next/font/google";
import { CartProvider } from "@/context/CartContext";
import { CatalogProvider } from "@/context/CatalogContext";
import { getCatalog } from "@/lib/catalog";
import { canOrder } from "@/lib/shopify";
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

const description =
  "Butter, but make it cinematic. Flavoured butters and sweet spreads, made in small batches in Dubai from local A2 butter.";

/** The live address, used to build full links in link previews. */
const siteUrl =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://thespread.vercel.app");

export const viewport: Viewport = { themeColor: "#f8efcf" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "The Daily Spread",
  title: "The Daily Spread | Dubai-Born Gourmet Flavored Butters & Spreads",
  description,
  keywords: ["gourmet butter", "flavored butter", "Dubai spreads", "saffron honey butter", "karak chai butter", "artisanal butter", "B2C food brand"],
  authors: [{ name: "The Daily Spread" }],
  alternates: { canonical: "/" },
  openGraph: {
    title: "The Daily Spread | Gourmet Flavored Butters & Spreads",
    description,
    url: "/",
    siteName: "The Daily Spread",
    type: "website",
    locale: "en_AE",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Daily Spread | Gourmet Flavored Butters & Spreads",
    description,
  },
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
        <CatalogProvider products={products} ordering={canOrder}>
          <CartProvider>{children}</CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
