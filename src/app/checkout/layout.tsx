import type { Metadata } from "next";

// Private to each shopper: give it a plain title and keep it out of search results.
export const metadata: Metadata = { title: "Checkout | The Daily Spread", robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
