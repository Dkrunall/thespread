"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { Play } from "lucide-react";
import type { ProductVideo } from "@/data/product-media";

type Item = { kind: "photo" } | { kind: "texture"; src: string } | { kind: "video"; video: ProductVideo };

/** The product photo, with its texture close-up and videos as thumbnails underneath. */
export default function ProductGallery({
  name,
  color,
  photo,
  thumb,
  tall,
  texture,
  videos = [],
}: {
  name: string;
  color: string;
  photo: ReactNode;
  thumb: ReactNode;
  tall: boolean;
  texture?: string;
  videos?: ProductVideo[];
}) {
  const items: Item[] = [
    { kind: "photo" },
    ...(texture ? [{ kind: "texture" as const, src: texture }] : []),
    ...videos.map((video) => ({ kind: "video" as const, video })),
  ];
  const [current, setCurrent] = useState(0);
  const item = items[current];

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse lg:items-start">
      <div className={`relative w-full lg:flex-1 ${tall ? "aspect-[3/4]" : "aspect-square"} overflow-hidden rounded-sm`} style={{ background: color }}>
        {item.kind === "photo" && photo}
        {item.kind === "texture" && (
          <Image src={item.src} alt={`Close-up of ${name}`} fill sizes="(min-width: 1024px) 45vw, 92vw" className="object-cover" />
        )}
        {item.kind === "video" && (
          <video
            key={item.video.src}
            src={item.video.src}
            poster={item.video.poster}
            aria-label={`${item.video.label}, ${name}`}
            autoPlay
            muted={!item.video.sound}
            loop={!item.video.sound}
            controls={item.video.sound}
            playsInline
            preload="metadata"
            className={`absolute inset-0 h-full w-full ${item.video.sound ? "bg-ink object-contain" : "object-cover"}`}
          />
        )}
      </div>

      {items.length > 1 && (
        <ul className="flex gap-3 lg:flex-col" aria-label={`${name} photos and videos`}>
          {items.map((it, i) => {
            const label = it.kind === "photo" ? "Photo" : it.kind === "texture" ? "Texture close-up" : it.video.label;
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-label={label}
                  aria-pressed={i === current}
                  className={`relative block h-24 w-[4.5rem] overflow-hidden rounded-sm border-2 transition-colors md:h-28 md:w-[5.25rem] ${
                    i === current ? "border-green" : "border-transparent hover:border-ink/30"
                  }`}
                  style={{ background: color }}
                >
                  {it.kind === "photo" && thumb}
                  {it.kind === "texture" && <Image src={it.src} alt="" fill sizes="84px" className="object-cover" />}
                  {it.kind === "video" && (
                    <>
                      <Image src={it.video.poster} alt="" fill sizes="84px" className="object-cover" />
                      <span aria-hidden className="absolute inset-0 grid place-items-center">
                        <span className="grid size-8 place-items-center rounded-full bg-card/90 text-green shadow-paper">
                          <Play className="size-4 translate-x-px fill-current" />
                        </span>
                      </span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
