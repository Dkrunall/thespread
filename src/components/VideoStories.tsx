"use client";

import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import ProductArt from "./ProductArt";
import { useCatalog } from "@/context/CatalogContext";
import { clubVideos, INSTAGRAM_PROFILE, instagramEmbed } from "@/data/butter-club";
import type { InstaPost } from "@/lib/instagram";

const tilts = ["-rotate-3", "rotate-2 lg:translate-y-6", "-rotate-1", "rotate-3 lg:translate-y-6"];
const tapes = ["#87d1cc", "#f283ae", "#bdd39e", "#ffdf7e"];

/** The Butter Club: our latest Instagram posts (live from Behold), pinned up as polaroids. */
export default function VideoStories({ posts = [] }: { posts?: InstaPost[] }) {
  const { getProduct } = useCatalog();

  return (
    <section id="butter-club" className="overflow-x-clip">
      <div className="mx-auto max-w-[1400px] px-5 md:px-12 py-20 md:py-32">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="display text-green text-6xl md:text-8xl">The Butter Club</h2>
          <p className="hand text-4xl text-pink-deep md:pb-2">straight from our Instagram</p>
        </div>
        {posts.length > 0 ? (
          <ul className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            {posts.map((p, i) => (
              <li
                key={p.id}
                className={`relative bg-white p-4 pb-5 shadow-paper ${tilts[i % tilts.length]} transition-transform duration-300 hover:rotate-0`}
              >
                <span
                  aria-hidden
                  className="absolute -top-3 left-1/2 z-10 h-7 w-24 -translate-x-1/2 -rotate-2 opacity-80"
                  style={{ background: tapes[i % tapes.length] }}
                />
                <a href={p.permalink} target="_blank" rel="noopener noreferrer" className="group block">
                  <div className="relative aspect-square overflow-hidden bg-paper">
                    <Image
                      src={p.image}
                      alt={p.caption || "Instagram post by The Daily Spread"}
                      width={p.width}
                      height={p.height}
                      unoptimized
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {p.isVideo && (
                      <span aria-hidden className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-card/90 text-green shadow-paper">
                        <Play className="size-5 translate-x-px fill-current" />
                      </span>
                    )}
                  </div>
                  {p.caption && <p className="mt-3 line-clamp-2 leading-snug">{p.caption}</p>}
                  <span className="typed mt-2 inline-block text-green underline underline-offset-4 group-hover:text-pink-deep">
                    {p.isVideo ? "Watch on Instagram" : "See on Instagram"}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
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
        )}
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
