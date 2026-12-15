"use client";

import Link from "next/link";
import ProductArt from "./ProductArt";
import { useCatalog } from "@/context/CatalogContext";
import { clubVideos, INSTAGRAM_PROFILE, instagramEmbed } from "@/data/butter-club";

const tilts = ["-rotate-3", "rotate-2 lg:translate-y-6", "-rotate-1", "rotate-3 lg:translate-y-6"];
const tapes = ["#87d1cc", "#f283ae", "#bdd39e", "#ffdf7e"];

/** The Butter Club: our Instagram videos, pinned up as polaroids. */
export default function VideoStories() {
  const { getProduct } = useCatalog();

  return (
    <section id="butter-club" className="overflow-x-clip">
      <div className="mx-auto max-w-[1400px] px-5 md:px-12 py-20 md:py-32">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="display text-green text-6xl md:text-8xl">The Butter Club</h2>
          <p className="hand text-4xl text-pink-deep md:pb-2">straight from our Instagram</p>
        </div>
        <ul className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {clubVideos.map((v, i) => {
            const product = getProduct(v.productId);
            const embed = v.url ? instagramEmbed(v.url) : null;
            return (
              <li
                key={v.title}
                className={`relative flex flex-col bg-white p-4 pb-6 shadow-paper ${tilts[i % tilts.length]} transition-transform duration-300 hover:rotate-0`}
              >
                <span
                  aria-hidden
                  className="absolute -top-3 left-1/2 z-10 h-7 w-24 -translate-x-1/2 -rotate-2 opacity-80"
                  style={{ background: tapes[i % tapes.length] }}
                />
                <div className="relative aspect-[4/5] overflow-hidden bg-paper">
                  {embed ? (
                    <iframe
                      src={embed}
                      title={v.title}
                      loading="lazy"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  ) : (
                    <>
                      {product && <ProductArt product={product} variant="thumb" sizes="(min-width: 1024px) 22vw, 90vw" />}
                      <span className="hand absolute bottom-3 left-3 -rotate-2 bg-butter px-3 py-1 text-2xl shadow-paper">video coming soon</span>
                    </>
                  )}
                </div>
                <h3 className="hand mt-4 text-4xl">{v.title}</h3>
                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-2">
                  {v.url && (
                    <a href={v.url} target="_blank" rel="noopener noreferrer" className="typed text-green underline underline-offset-4 hover:text-pink-deep">
                      Watch on Instagram
                    </a>
                  )}
                  {product && (
                    <Link href={`/spreads/${v.productId}`} className="typed text-green underline underline-offset-4 hover:text-pink-deep">
                      Shop {product.name.replace(" Butter", "")}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {INSTAGRAM_PROFILE && (
          <div className="mt-16 text-center">
            <a href={INSTAGRAM_PROFILE} target="_blank" rel="noopener noreferrer" className="btn">
              Join the club on Instagram
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
