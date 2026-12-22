import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToBasket from "@/components/AddToBasket";
import ProductArt, { hasPhoto } from "@/components/ProductArt";
import FlavourNotes from "@/components/FlavourNotes";
import ProductGallery from "@/components/ProductGallery";
import { textures, videos } from "@/data/product-media";
import FormatSwitch from "@/components/FormatSwitch";
import TrustStrip from "@/components/TrustStrip";
import { shopHref } from "@/lib/shop-href";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import ProductReviews from "@/components/ProductReviews";
import Stars from "@/components/Stars";
import Price from "@/components/Price";
import TrustBadges from "@/components/TrustBadges";
import { collectionsFor, flavourOf, pairings, unitOf } from "@/data/products";
import { getCatalog } from "@/lib/catalog";
import { collectionLabel, fill, jsonLd, productSeo, SITE_URL } from "@/data/seo";
import { getProductReviews, reviewsEnabled } from "@/lib/reviews";

// Spreads added in Shopify later get a page without a rebuild.
export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  return (await getCatalog()).map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = (await getCatalog()).find((p) => p.id === id);
  if (!product) return {};
  const seo = productSeo(product);
  const title = seo?.title ?? `${product.name} | The Daily Spread`;
  const description = seo
    ? fill(seo.description, product, unitOf(product))
    : `${product.description} A ${unitOf(product)}, made in small batches in Dubai. AED ${product.price}.`;
  const url = `/spreads/${product.id}`;
  // Jars with a photo get their own preview card (public/og, made by scripts/build-brand-images.py).
  const image = hasPhoto(product.id)
    ? { url: `/og/${product.id}.jpg`, width: 1200, height: 630, alt: `${product.name} by The Daily Spread` }
    : { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "The Daily Spread" };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "The Daily Spread", type: "website", locale: "en_AE", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function SpreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const products = await getCatalog();
  const product = products.find((p) => p.id === id);
  if (!product) notFound();

  const rated = reviewsEnabled ? await getProductReviews(product.id) : null;
  const seo = productSeo(product);
  const size = unitOf(product);
  const isBread = product.format === "bread";
  const answer = seo ? fill(seo.answer, product, size) : product.description;
  const faqs = (seo?.faqs ?? []).map((f) => ({ q: f.q, a: fill(f.a, product, size) }));
  const pageUrl = `${SITE_URL}/spreads/${product.id}`;
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: answer,
      image: hasPhoto(product.id) ? `${SITE_URL}/og/${product.id}.jpg` : product.image ?? `${SITE_URL}/opengraph-image.jpg`,
      brand: { "@type": "Brand", name: "The Daily Spread" },
      ...(product.grams ? { weight: { "@type": "QuantitativeValue", value: product.grams, unitCode: "GRM" } } : {}),
      offers: {
        "@type": "Offer",
        url: pageUrl,
        price: product.price.toFixed(2),
        priceCurrency: "AED",
        availability: product.available === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
        seller: { "@id": `${SITE_URL}/#organization` },
      },
      // Only when real, published reviews are on the page.
      ...(rated && rated.count > 0
        ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rated.average.toFixed(1), reviewCount: rated.count } }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: collectionLabel(product), item: `${SITE_URL}/#shop` },
        { "@type": "ListItem", position: 3, name: product.name, item: pageUrl },
      ],
    },
    ...(faqs.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]
      : []),
  ];
  const collection = collectionsFor(products).find((c) => product.tags.includes(c.tag));
  const goesOn = pairings.filter((p) => p.pairsWith.includes(flavourOf(product))).map((p) => p.label);
  const related = products
    .filter((p) => p.id !== product.id && p.available !== false)
    .sort((a, b) => Number(b.tags.includes(collection?.tag ?? "")) - Number(a.tags.includes(collection?.tag ?? "")))
    .slice(0, 4);

  return (
    <>
      <Header />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <main className="flex-1">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-5 pt-32 pb-20 md:px-12 md:pt-40 lg:grid-cols-2 lg:gap-16 lg:pb-28">
          <ProductGallery
            name={product.name}
            color={product.color}
            tall={hasPhoto(product.id)}
            photo={<ProductArt product={product} eager sizes="(min-width: 1024px) 45vw, 92vw" />}
            thumb={<ProductArt product={product} variant="thumb" sizes="84px" />}
            texture={textures.has(flavourOf(product)) ? `/textures/${flavourOf(product)}.webp` : undefined}
            videos={videos[flavourOf(product)]}
          />

          <div>
            {collection && (
              <Link href={shopHref(collection.id)} className="typed text-green hover:text-pink-deep">
                {collection.label}
              </Link>
            )}
            <h1 className="display text-green mt-3 text-6xl md:text-8xl">{product.name}</h1>
            {rated && rated.count > 0 && (
              <a href="#reviews" className="mt-3 inline-flex items-center gap-2 font-mono hover:text-pink-deep">
                <Stars value={rated.average} label={`Rated ${rated.average.toFixed(1)} out of 5`} />
                <span>
                  {rated.average.toFixed(1)} ({rated.count} {rated.count === 1 ? "review" : "reviews"})
                </span>
              </a>
            )}
            <p className="mt-5 text-xl leading-snug md:text-2xl">{answer}</p>
            <p className="typed mt-6 text-2xl">
              <Price product={product} /> <span className="font-normal text-lg">/ {unitOf(product)}</span>
            </p>

            <FormatSwitch product={product} products={products} />

            <AddToBasket product={product} />
            <TrustStrip />

            <FlavourNotes flavourId={flavourOf(product)} />
            {!isBread && <TrustBadges flavourId={flavourOf(product)} />}

            {faqs.length > 0 && (
              <section aria-labelledby="faq-title" className="mt-10">
                <h2 id="faq-title" className="display text-3xl text-green md:text-4xl">
                  Frequently asked questions
                </h2>
                <div className="mt-4">
                  {faqs.map((f) => (
                    <details key={f.q} className="group border-b-2 border-dashed border-ink/25 py-4">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-lg font-semibold">
                        <h3>{f.q}</h3>
                        <span aria-hidden className="typed text-2xl leading-none text-pink-deep transition-transform group-open:rotate-45">+</span>
                      </summary>
                      <p className="mt-2 leading-relaxed">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            <dl className="ruled mt-10 grid gap-0 pl-11 pr-5 py-5 text-lg shadow-paper md:pl-[92px]">
              {goesOn.length > 0 && (
                <div className="py-3">
                  <dt className="typed">Good on</dt>
                  <dd className="hand text-4xl text-pink-deep">{goesOn.join(", ")}</dd>
                </div>
              )}
              {isBread ? (
                <div className="py-3">
                  <dt className="typed">Best with</dt>
                  <dd className="hand text-4xl text-pink-deep">
                    <Link href={shopHref("all")} className="hover:text-green">
                      any of our butters
                    </Link>
                  </dd>
                </div>
              ) : (
                <>
                  <div className="py-3">
                    <dt className="typed">Serve it</dt>
                    <dd>At 21°C. Leave it out for 15 to 20 minutes first.</dd>
                  </div>
                  <div className="py-3">
                    <dt className="typed">Keep it</dt>
                    <dd>Up to 90 days in the fridge sealed, or 6 months frozen. Three weeks once opened.</dd>
                  </div>
                </>
              )}
              <div className="py-3">
                <dt className="typed">Delivery</dt>
                <dd>{isBread ? "Across the UAE." : "Chilled, across the UAE."} Free on orders over AED 99.</dd>
              </div>
            </dl>
          </div>
        </div>

        {rated && (
          <ProductReviews handle={product.id} productName={product.name} reviews={rated.reviews} average={rated.average} count={rated.count} />
        )}

        <section className="bg-card border-t-2 border-dashed border-ink/20">
          <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-12 md:py-24">
            <h2 className="display text-green text-5xl md:text-7xl">Also on the table</h2>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-7 lg:grid-cols-4">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
